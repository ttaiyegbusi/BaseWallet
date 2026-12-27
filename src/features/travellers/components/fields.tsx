import { CalendarDays, ChevronDown, FileCheck, X } from "lucide-react";
import { type ReactNode, useId, useRef, useState } from "react";
import { Flag } from "@/components/flag";
import { formatBirthDateInput, fromIsoDate, toIsoDate } from "../birth-date";
import { PHONE_COUNTRIES } from "../countries";
import type { Phone } from "../types";

const BOX =
  "h-10 w-full rounded-xl border bg-white px-3 text-sm placeholder:text-[#a7adba]";
const boxBorder = (error?: string) =>
  error ? "border-danger" : "border-line-strong";

interface FieldProps {
  label: string;
  error?: string;
  className?: string;
}

interface FrameProps extends FieldProps {
  id: string;
  children: ReactNode;
}

function Frame({ id, label, error, className = "", children }: FrameProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13px]">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-danger-text">
          {error}
        </p>
      )}
    </div>
  );
}

/** Ties the message to the field for screen readers. */
const errorProps = (id: string, error?: string) => ({
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});

interface TextFieldProps extends FieldProps {
  value: string;
  placeholder: string;
  type?: "text" | "email";
  autoComplete?: string;
  onChange: (value: string) => void;
}

export function TextField({
  value,
  placeholder,
  type = "text",
  autoComplete = "off",
  onChange,
  ...field
}: TextFieldProps) {
  const id = useId();
  return (
    <Frame id={id} {...field}>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        {...errorProps(id, field.error)}
        className={`${BOX} ${boxBorder(field.error)}`}
      />
    </Frame>
  );
}

interface SelectFieldProps extends FieldProps {
  value: string;
  placeholder: string;
  options: (string | { value: string; name: string })[];
  onChange: (value: string) => void;
}

export function SelectField({
  value,
  placeholder,
  options,
  onChange,
  ...field
}: SelectFieldProps) {
  const id = useId();
  return (
    <Frame id={id} {...field}>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          {...errorProps(id, field.error)}
          className={`${BOX} ${boxBorder(field.error)} cursor-pointer appearance-none pr-10 ${value ? "" : "text-[#a7adba]"}`}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => {
            const { value, name } =
              typeof option === "string"
                ? { value: option, name: option }
                : option;
            return (
              <option key={value} value={value} className="text-ink">
                {name}
              </option>
            );
          })}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3.5 size-4"
        />
      </div>
    </Frame>
  );
}

interface FileFieldProps extends FieldProps {
  value: File | null;
  placeholder: string;
  /** File endings, for example ".pdf,.png". */
  accept: string;
  onChange: (value: File | null) => void;
}

/** Click to choose a file, or drop one on it. */
export function FileField({
  value,
  placeholder,
  accept,
  onChange,
  ...field
}: FileFieldProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isOver, setIsOver] = useState(false);

  return (
    <Frame id={id} {...field}>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsOver(true);
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsOver(false);
          const file = event.dataTransfer.files.item(0);
          if (file) onChange(file);
        }}
        className={`relative flex h-10 items-center rounded-xl border border-dashed text-sm transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${
          isOver ? "border-brand bg-brand-faint" : boxBorder(field.error)
        }`}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          onChange={(event) => {
            const file = event.target.files?.item(0);
            if (file) onChange(file);
            // Lets the same file be chosen again after it is removed.
            event.target.value = "";
          }}
          {...errorProps(id, field.error)}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
        {value ? (
          <>
            <FileCheck
              aria-hidden="true"
              className="ml-3 size-4 shrink-0 text-done"
            />
            <span role="status" className="min-w-0 flex-1 truncate px-2">
              {value.name}
            </span>
            <button
              type="button"
              aria-label={`Remove ${value.name}`}
              onClick={() => {
                onChange(null);
                inputRef.current?.focus();
              }}
              className="relative flex size-10 shrink-0 items-center justify-center text-body"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </>
        ) : (
          <span className="flex-1 px-3 text-center text-[#a7adba]">
            {placeholder}
          </span>
        )}
      </div>
    </Frame>
  );
}

interface BirthDateFieldProps extends FieldProps {
  /** DD-MM-YYYY */
  value: string;
  /** The last day that can be picked, for example "2026-11-13". */
  latest: string;
  onChange: (value: string) => void;
}

/** Can be typed, or picked from the browser's own calendar. */
export function BirthDateField({
  value,
  latest,
  onChange,
  ...field
}: BirthDateFieldProps) {
  const id = useId();
  const pickerRef = useRef<HTMLInputElement>(null);
  return (
    <Frame id={id} {...field}>
      <div className="relative">
        <input
          id={id}
          inputMode="numeric"
          value={value}
          placeholder="DD-MM-YYYY"
          autoComplete="off"
          onChange={(event) =>
            onChange(formatBirthDateInput(event.target.value))
          }
          {...errorProps(id, field.error)}
          className={`${BOX} ${boxBorder(field.error)} pr-10`}
        />
        {/* Only here to open the calendar from the button. */}
        <input
          ref={pickerRef}
          type="date"
          tabIndex={-1}
          aria-hidden="true"
          max={latest}
          value={toIsoDate(value) ?? ""}
          onChange={(event) =>
            event.target.value && onChange(fromIsoDate(event.target.value))
          }
          className="pointer-events-none absolute right-0 bottom-0 h-10 w-10 opacity-0"
        />
        <button
          type="button"
          aria-label={`Open the calendar for ${field.label.toLowerCase()}`}
          onClick={() => pickerRef.current?.showPicker()}
          className="absolute top-0 right-0 flex size-10 items-center justify-center"
        >
          <CalendarDays aria-hidden="true" className="size-[18px]" />
        </button>
      </div>
    </Frame>
  );
}

interface PhoneFieldProps extends FieldProps {
  value: Phone;
  onChange: (value: Phone) => void;
}

export function PhoneField({ value, onChange, ...field }: PhoneFieldProps) {
  const id = useId();
  const country =
    PHONE_COUNTRIES.find((item) => item.code === value.country) ??
    PHONE_COUNTRIES[0];
  return (
    <Frame id={id} {...field}>
      <div
        className={`flex h-10 items-center rounded-xl border bg-white ${boxBorder(field.error)}`}
      >
        <span className="relative flex h-full shrink-0 items-center gap-1.5 px-3">
          <Flag
            country={country.code}
            className="size-[18px] shadow-[0_0_0_1px_var(--color-line)]"
          />
          <ChevronDown aria-hidden="true" className="size-4" />
          <select
            aria-label={`Country for ${field.label.toLowerCase()}`}
            value={country.code}
            onChange={(event) =>
              onChange({ ...value, country: event.target.value })
            }
            className="absolute inset-0 cursor-pointer opacity-0"
          >
            {PHONE_COUNTRIES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name} ({item.example.split(" ")[0]})
              </option>
            ))}
          </select>
        </span>
        <span aria-hidden="true" className="h-7 w-px bg-line-strong" />
        <input
          id={id}
          type="tel"
          value={value.number}
          placeholder={country.example}
          autoComplete="off"
          onChange={(event) =>
            onChange({ ...value, number: event.target.value })
          }
          {...errorProps(id, field.error)}
          className="h-full min-w-0 flex-1 rounded-r-xl px-2 text-sm placeholder:text-[#a7adba]"
        />
      </div>
    </Frame>
  );
}
