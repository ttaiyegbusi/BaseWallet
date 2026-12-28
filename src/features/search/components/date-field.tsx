import { Calendar as CalendarIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { Dropdown } from "@/components/dropdown";
import { dateParts, formatDate } from "@/features/flights/time";
import { Calendar } from "./calendar";
import { fieldCard, FieldText } from "./field";

interface DateFieldProps extends ComponentProps<typeof Calendar> {
  label: string;
  placeholder?: string;
  className?: string;
}

export function DateField({
  label,
  placeholder = "Choose travel date",
  className = "",
  onChoose,
  ...calendar
}: DateFieldProps) {
  const { value } = calendar;
  return (
    <Dropdown
      align="left"
      className={`${fieldCard} ${className}`}
      trigger={
        <>
          <FieldText
            label={label}
            value={value && `${formatDate(value)} ${dateParts(value).year}`}
            placeholder={placeholder}
          />
          <CalendarIcon
            aria-hidden="true"
            className="size-5 shrink-0 text-muted"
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
