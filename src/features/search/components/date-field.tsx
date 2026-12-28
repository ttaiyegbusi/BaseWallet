import { Calendar as CalendarIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { Dropdown, type DropdownControl } from "@/components/dropdown";
import { dateParts, formatDate } from "@/features/flights/time";
import { Calendar } from "./calendar";
import { fieldCard, FieldText } from "./field";

interface DateFieldProps extends ComponentProps<typeof Calendar> {
  label: string;
  menu: DropdownControl;
  /** Leaves out the picture on phones, where two dates share a line. */
  isNarrow?: boolean;
  /** The side of the field that the calendar lines up with. */
  align?: "left" | "right";
  className?: string;
}

export function DateField({
  label,
  menu,
  isNarrow,
  align = "left",
  className = "",
  onChoose,
  ...calendar
}: DateFieldProps) {
  const { value } = calendar;
  return (
    <Dropdown
      control={menu}
      align={align}
      className={`${fieldCard} ${className}`}
      trigger={
        <>
          <FieldText
            label={label}
            value={value && `${formatDate(value)} ${dateParts(value).year}`}
            placeholder="Choose travel date"
          />
          <CalendarIcon
            aria-hidden="true"
            className={`h-5 shrink-0 text-muted transition-all duration-450 ease-glide ${isNarrow ? "w-5 max-sm:-ml-2 max-sm:w-0 max-sm:opacity-0" : "w-5"}`}
          />
        </>
      }
      triggerClassName="flex w-full items-center justify-between gap-2 rounded-2xl px-4 py-[13px] text-left"
      panelClassName="w-[300px]"
    >
      {(close) => (
        <Calendar
          {...calendar}
          onChoose={(date) => {
            onChoose(date);
            close();
          }}
        />
      )}
    </Dropdown>
  );
}
