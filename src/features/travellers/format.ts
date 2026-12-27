import { ageOn, toIsoDate } from "./birth-date";
import type { Traveller, TravellerType } from "./types";
import type { Passenger } from "@/features/seats/types";

const TYPE_NAMES: Record<TravellerType, [one: string, many: string]> = {
  adult: ["Adult", "Adults"],
  child: ["Child", "Children"],
  infant: ["Infant", "Infants"],
};

export const typeName = (type: TravellerType): string => TYPE_NAMES[type][0];

/** "3 Adults, 2 Children, 1 Infant" */
export function groupSummary(group: { type: TravellerType }[]): string {
  return (Object.keys(TYPE_NAMES) as TravellerType[])
    .map((type) => {
      const count = group.filter((person) => person.type === type).length;
      return count > 0 && `${count} ${TYPE_NAMES[type][count === 1 ? 0 : 1]}`;
    })
    .filter(Boolean)
    .join(", ");
}

/** The shorter form the seat page needs. */
export function toPassenger(
  traveller: Pick<Traveller, "id" | "type" | "fullName" | "birthDate">,
  index: number,
  departDate: string,
): Passenger {
  const fullName = traveller.fullName.trim() || `Passenger ${index + 1}`;
  const names = fullName.split(/\s+/);
  const birth = toIsoDate(traveller.birthDate);
  return {
    id: traveller.id,
    firstName: traveller.fullName.trim() ? names[0] : fullName,
    fullName,
    initials: names
      .slice(0, 2)
      .map((name) => name[0].toUpperCase())
      .join(""),
    type: traveller.type,
    age:
      traveller.type === "child" && birth
        ? ageOn(birth, departDate)
        : undefined,
  };
}
