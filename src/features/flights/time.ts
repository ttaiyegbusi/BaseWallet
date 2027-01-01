/**
 * Flight times are local wall-clock times such as "2026-11-13T23:00". They are
 * read as if they were UTC, so the viewer's own time zone never changes them.
 */

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const MINUTE = 60_000;

const read = (local: string) => new Date(`${local.slice(0, 16)}:00Z`);
const write = (date: Date) => date.toISOString().slice(0, 16);

export function addMinutes(local: string, minutes: number): string {
  return write(new Date(read(local).getTime() + minutes * MINUTE));
}

export function minutesBetween(from: string, to: string): number {
  return (read(to).getTime() - read(from).getTime()) / MINUTE;
}

/** Moves a date such as "2026-11-13" by whole days. */
export function addDays(date: string, days: number): string {
  return addMinutes(`${date}T00:00`, days * 24 * 60).slice(0, 10);
}

/** Whether a date is a whole month, such as "2026-11". */
export const isMonth = (date: string): boolean => date.length === 7;

/** Compares dates and whole months. A month isn't earlier than a day in it. */
export const isEarlier = (date: string, other: string): boolean =>
  date < other.slice(0, date.length);

/** Today where the user is, for example "2026-12-28". */
export function today(): string {
  const now = new Date();
  return addMinutes(now.toISOString(), -now.getTimezoneOffset()).slice(0, 10);
}

export function addMonths(month: string, count: number): string {
  const date = read(`${month}-01T00:00`);
  date.setUTCMonth(date.getUTCMonth() + count);
  return write(date).slice(0, 7);
}

const zoneFormats = new Map<string, Intl.DateTimeFormat>();

/** Local time in a time zone, allowing for summer time. */
function toLocal(date: Date, timeZone: string): string {
  let format = zoneFormats.get(timeZone);
  if (!format) {
    // Swedish dates are already written as 2026-11-13 23:00.
    format = new Intl.DateTimeFormat("sv-SE", {
      timeZone,
      dateStyle: "short",
      timeStyle: "short",
    });
    zoneFormats.set(timeZone, format);
  }
  return format.format(date).replace(" ", "T");
}

export const localNow = (timeZone: string): string =>
  toLocal(new Date(), timeZone);

/** The moment, in milliseconds, that a clock in a time zone shows a time. */
export function toInstant(local: string, timeZone: string): number {
  const asUtc = read(local);
  const zoneAhead = minutesBetween(local, toLocal(asUtc, timeZone));
  return asUtc.getTime() - zoneAhead * MINUTE;
}

/** Local time in one zone, some minutes after a local time in another. */
export function addMinutesAcrossZones(
  local: string,
  minutes: number,
  fromZone: string,
  toZone: string,
): string {
  const start = toInstant(local, fromZone);
  return toLocal(new Date(start + minutes * MINUTE), toZone);
}

export function minuteOfDay(local: string): number {
  const date = read(local);
  return date.getUTCHours() * 60 + date.getUTCMinutes();
}

/** "11:00pm" */
export function formatTime(local: string): string {
  const [hours, minutes] = local.slice(11, 16).split(":").map(Number);
  const suffix = hours < 12 ? "am" : "pm";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")}${suffix}`;
}

/** "23:00" */
export function formatMinuteOfDay(minute: number): string {
  const hours = String(Math.floor(minute / 60)).padStart(2, "0");
  return `${hours}:${String(minute % 60).padStart(2, "0")}`;
}

export function dateParts(local: string) {
  const date = read(local.length === 10 ? `${local}T00:00` : local);
  return {
    weekday: DAYS[date.getUTCDay()],
    day: date.getUTCDate(),
    month: MONTHS[date.getUTCMonth()],
    year: date.getUTCFullYear(),
  };
}

/** "Fri 13 Nov" */
export function formatDate(local: string): string {
  const { weekday, day, month } = dateParts(local);
  return `${weekday} ${day} ${month}`;
}

/** "1st", "22nd", "13th" */
export function formatDayOrdinal(day: number): string {
  const isTeen = day >= 11 && day <= 13;
  const suffix = (!isTeen && ["th", "st", "nd", "rd"][day % 10]) || "th";
  return `${day}${suffix}`;
}

const monthFormat = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  timeZone: "UTC",
});

/** "November", for a day or a whole month */
export const formatMonth = (date: string): string =>
  monthFormat.format(read(`${date.slice(0, 7)}-01T00:00`));

/** "17 Dec 2026, 14:32" */
export function formatDateTime(local: string): string {
  const { day, month, year } = dateParts(local);
  return `${day} ${month} ${year}, ${local.slice(11, 16)}`;
}

/** "13–15 Nov", or "30 Nov–2 Dec" across two months. */
export function formatDateRange(from: string, to: string): string {
  const start = dateParts(from);
  const end = dateParts(to);
  if (from === to) return formatDate(from);
  return start.month === end.month
    ? `${start.day}–${end.day} ${end.month}`
    : `${start.day} ${start.month}–${end.day} ${end.month}`;
}

/** "11h 20m" */
export function formatDuration(minutes: number): string {
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
}
