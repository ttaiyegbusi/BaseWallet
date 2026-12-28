import type { GroupSize } from "@/features/flights/types";
import { EMPTY_PHONE, sampleTravellers } from "./data/sample-travellers";
import type { Traveller, TravellerType } from "./types";

const TYPES: TravellerType[] = ["adult", "child", "infant"];

const emptyTraveller = (type: TravellerType, number: number): Traveller => ({
  id: `${type}-${number}`,
  type,
  fullName: "",
  title: "",
  nationality: "",
  gender: "",
  birthDate: "",
  email: "",
  phone: EMPTY_PHONE,
});

/**
 * One traveller for each person searched for, with what has been typed in so
 * far. The sample family fills the first places.
 */
export function travellersFor(
  group: GroupSize,
  typedIn: Record<string, Traveller> = {},
): Traveller[] {
  return TYPES.flatMap((type) => {
    const samples = sampleTravellers.filter((person) => person.type === type);
    return Array.from({ length: group[type] }, (_, index) => {
      const start = samples[index] ?? emptyTraveller(type, index + 1);
      return typedIn[start.id] ?? start;
    });
  });
}
