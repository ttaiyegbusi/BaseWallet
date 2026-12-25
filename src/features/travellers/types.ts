export type TravellerType = "adult" | "child" | "infant";

export interface Phone {
  /** Country whose dialling code is used, for example "NG". */
  country: string;
  number: string;
}

export interface Contact {
  email: string;
  phone: Phone;
  noNewsletters: boolean;
}

/** What the traveller types in. Empty strings are fields not filled in yet. */
export interface Traveller {
  id: string;
  type: TravellerType;
  fullName: string;
  title: string;
  nationality: string;
  gender: string;
  /** DD-MM-YYYY */
  birthDate: string;
  email: string;
  phone: Phone;
}
