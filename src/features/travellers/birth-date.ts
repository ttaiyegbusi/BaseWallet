import type { TravellerType } from "./types";

/** Adds the dashes while someone types: "14031984" becomes "14-03-1984". */
export function formatBirthDateInput(text: string): string {
  const digits = text.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)]
    .filter(Boolean)
    .join("-");
}

/** "14-03-1984" to "1984-03-14", or null if there is no such day. */
export function toIsoDate(birthDate: string): string | null {
  const match = birthDate.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (!match) return null;
  const iso = `${match[3]}-${match[2]}-${match[1]}`;
  const date = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso)
    ? iso
    : null;
}

export function fromIsoDate(iso: string): string {
  return iso.split("-").reverse().join("-");
}

/** Whole years between two dates such as "1984-03-14". */
export function ageOn(birthIso: string, onIso: string): number {
  const years = Number(onIso.slice(0, 4)) - Number(birthIso.slice(0, 4));
  return onIso.slice(5) < birthIso.slice(5) ? years - 1 : years;
}

export function typeForAge(age: number): TravellerType {
  if (age < 2) return "infant";
  return age < 12 ? "child" : "adult";
}
