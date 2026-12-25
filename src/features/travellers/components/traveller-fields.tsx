import { NATIONALITIES } from "../countries";
import { typeName } from "../format";
import type { Traveller } from "../types";
import type { FieldErrors } from "../validate";
import { BirthDateField, PhoneField, SelectField, TextField } from "./fields";

const TITLES = {
  adult: ["Mr", "Mrs", "Miss", "Ms", "Dr"],
  child: ["Master", "Miss"],
  infant: ["Master", "Miss"],
};
const GENDERS = ["Female", "Male"];

interface TravellerFieldsProps {
  traveller: Traveller;
  /** Position in the group, from 1. */
  number: number;
  errors: FieldErrors;
  departDate: string;
  onChange: (change: Partial<Traveller>) => void;
}

export function TravellerFields({
  traveller,
  number,
  errors,
  departDate,
  onChange,
}: TravellerFieldsProps) {
  const errorOf = (field: keyof Traveller) =>
    errors[`${traveller.id}.${field}`];

  return (
    <fieldset className="rounded-[14px] bg-white p-3 pb-4">
      <legend className="sr-only">
        Passenger {number}, {typeName(traveller.type)}
      </legend>
      <p
        aria-hidden="true"
        className="mb-3 border-b border-line pb-2.5 text-body"
      >
        Passenger {number}, {typeName(traveller.type)}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label="Full Name"
          placeholder="Enter full name"
          value={traveller.fullName}
          error={errorOf("fullName")}
          onChange={(fullName) => onChange({ fullName })}
          className="sm:col-span-2"
        />
        <SelectField
          label="Title"
          placeholder="Select title"
          options={TITLES[traveller.type]}
          value={traveller.title}
          error={errorOf("title")}
          onChange={(title) => onChange({ title })}
        />
        <SelectField
          label="Nationality"
          placeholder="Select nationality"
          options={NATIONALITIES}
          value={traveller.nationality}
          error={errorOf("nationality")}
          onChange={(nationality) => onChange({ nationality })}
        />
        <SelectField
          label="Gender"
          placeholder="Select gender"
          options={GENDERS}
          value={traveller.gender}
          error={errorOf("gender")}
          onChange={(gender) => onChange({ gender })}
        />
        <BirthDateField
          label="Date of Birth"
          value={traveller.birthDate}
          latest={departDate}
          error={errorOf("birthDate")}
          onChange={(birthDate) => onChange({ birthDate })}
        />
        <TextField
          label="Email Address (optional)"
          type="email"
          placeholder="Enter email address"
          value={traveller.email}
          error={errorOf("email")}
          onChange={(email) => onChange({ email })}
        />
        <PhoneField
          label="Phone Number (optional)"
          value={traveller.phone}
          error={errorOf("phone")}
          onChange={(phone) => onChange({ phone })}
        />
      </div>
    </fieldset>
  );
}
