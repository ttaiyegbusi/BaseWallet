import type { TripType } from "@/features/flights/types";
import { FolderTabs } from "./folder-tabs";

const TRIPS: { id: TripType; name: string }[] = [
  { id: "one-way", name: "One Way" },
  { id: "return", name: "Return Trip" },
  { id: "multi-city", name: "Multi City" },
];

interface TripTabsProps {
  value: TripType;
  onChoose: (trip: TripType) => void;
}

export function TripTabs(props: TripTabsProps) {
  return <FolderTabs label="Kind of trip" tabs={TRIPS} {...props} />;
}
