import type { Contact, Phone, Traveller } from "../types";

const EMPTY_PHONE: Phone = { country: "NG", number: "" };

export const emptyContact: Contact = {
  email: "",
  phone: EMPTY_PHONE,
  noNewsletters: false,
};

/**
 * The sample group, filled in so the flow can be tried quickly. For real
 * customers, start with the same types and empty strings.
 */
export const sampleTravellers: Traveller[] = [
  {
    id: "p1",
    type: "adult",
    fullName: "Chinedu Holy Obi",
    title: "Mr",
    nationality: "Nigeria",
    gender: "Male",
    birthDate: "14-03-1984",
    email: "",
    phone: EMPTY_PHONE,
  },
  {
    id: "p2",
    type: "adult",
    fullName: "Sarah Holy Obi",
    title: "Mrs",
    nationality: "Nigeria",
    gender: "Female",
    birthDate: "02-09-1987",
    email: "",
    phone: EMPTY_PHONE,
  },
  {
    id: "p3",
    type: "adult",
    fullName: "John Holy Obi",
    title: "Mr",
    nationality: "Nigeria",
    gender: "Male",
    birthDate: "21-06-1990",
    email: "",
    phone: EMPTY_PHONE,
  },
  {
    id: "p4",
    type: "child",
    fullName: "Ada Holy Obi",
    title: "Miss",
    nationality: "Nigeria",
    gender: "Female",
    birthDate: "08-05-2017",
    email: "",
    phone: EMPTY_PHONE,
  },
  {
    id: "p5",
    type: "child",
    fullName: "Tobi Holy Obi",
    title: "Master",
    nationality: "Nigeria",
    gender: "Male",
    birthDate: "19-01-2020",
    email: "",
    phone: EMPTY_PHONE,
  },
  {
    id: "p6",
    type: "infant",
    fullName: "Zara Holy Obi",
    title: "Miss",
    nationality: "Nigeria",
    gender: "Female",
    birthDate: "30-07-2025",
    email: "",
    phone: EMPTY_PHONE,
  },
];
