import { ageOn, toIsoDate, typeForAge } from "./birth-date";
import type { Contact, Phone, Traveller, TravellerType } from "./types";

/** Messages by field name, for example "contact.email" or "p1.birthDate". */
export type FieldErrors = Record<string, string>;

const AGE_RULE: Record<TravellerType, string> = {
  adult: "Adults must be 12 or older on the day you fly",
  child: "Children must be 2 to 11 for the whole trip",
  infant: "Infants must be under 2 for the whole trip",
};

const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

function isPhone({ number }: Phone): boolean {
  const digits = number.replace(/\D/g, "").length;
  return /^[+\d\s()-]+$/.test(number) && digits >= 7 && digits <= 15;
}

function birthDateError(
  traveller: Traveller,
  departDate: string,
  lastDate: string,
): string | null {
  const birth = toIsoDate(traveller.birthDate);
  if (!birth) return "Enter a date as DD-MM-YYYY";
  if (birth > departDate) return "Date of birth must be before you fly";
  // Children and infants must still be that age on the last flight.
  const lastDay = traveller.type === "adult" ? departDate : lastDate;
  const fits =
    typeForAge(ageOn(birth, departDate)) === traveller.type &&
    typeForAge(ageOn(birth, lastDay)) === traveller.type;
  return fits ? null : AGE_RULE[traveller.type];
}

export function validateTravellers(
  contact: Contact,
  travellers: Traveller[],
  departDate: string,
  /** The day of the last flight. */
  lastDate: string,
): FieldErrors {
  const errors: FieldErrors = {};

  if (!isEmail(contact.email.trim())) {
    errors["contact.email"] = "Enter an email address";
  }
  if (!isPhone(contact.phone)) {
    errors["contact.phone"] = "Enter a phone number";
  }

  for (const traveller of travellers) {
    const { id } = traveller;
    if (!/\S+\s+\S+/.test(traveller.fullName)) {
      errors[`${id}.fullName`] = "Enter a first name and surname";
    }
    if (!traveller.title) errors[`${id}.title`] = "Select a title";
    if (!traveller.nationality) {
      errors[`${id}.nationality`] = "Select a nationality";
    }
    if (!traveller.gender) errors[`${id}.gender`] = "Select a gender";

    const dateError = birthDateError(traveller, departDate, lastDate);
    if (dateError) errors[`${id}.birthDate`] = dateError;

    // Each traveller's own email and phone are optional.
    if (traveller.email && !isEmail(traveller.email.trim())) {
      errors[`${id}.email`] = "Enter a valid email address";
    }
    if (traveller.phone.number && !isPhone(traveller.phone)) {
      errors[`${id}.phone`] = "Enter a valid phone number";
    }
  }
  return errors;
}
