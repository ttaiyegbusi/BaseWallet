import { Dropdown, type DropdownControl } from "@/components/dropdown";
import {
  dateParts,
  formatDayOrdinal,
  formatMonth,
  isMonth,
} from "@/features/flights/time";
import { DatePicker, type DatePickerProps } from "./date-picker";
import { fieldCard, FieldText, openRing } from "./field";

/** "8th November, 2026", or "Cheapest in November" for a whole month. */
function describeDate(date: string, isNarrow: boolean): string {
  const month = isNarrow ? formatMonth(date).slice(0, 3) : formatMonth(date);
  if (isMonth(date)) return `Cheapest in ${month}`;
  const { day, year } = dateParts(date);
  return `${formatDayOrdinal(day)} ${month}, ${year}`;
}

interface DateFieldProps extends DatePickerProps {
  label: string;
  menu: DropdownControl;
  /** Shortens the month, where two dates share a line. */
  isNarrow?: boolean;
  className?: string;
}

/** The calendar opens as wide as the nearest positioned element around it. */
export function DateField({
  label,
  menu,
  isNarrow = false,
  className = "",
  onChoose,
  ...picker
}: DateFieldProps) {
  const { value } = picker;
  return (
    <Dropdown
      control={menu}
      align="parent"
      className={`${fieldCard} ${className}`}
      trigger={
        <FieldText
          label={label}
          value={value && describeDate(value, isNarrow)}
          placeholder="Choose travel date"
        />
      }
      triggerClassName={`flex w-full rounded-2xl px-4 py-[13px] text-left ${openRing}`}
      panelClassName="inset-x-0 lg:inset-x-[15px]"
    >
      {(close) => (
        <DatePicker
          {...picker}
          onChoose={(date) => {
            onChoose(date);
            close();
          }}
        />
      )}
    </Dropdown>
  );
}
