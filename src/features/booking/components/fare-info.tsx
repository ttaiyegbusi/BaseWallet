import {
  BatteryCharging,
  Luggage,
  PlaneTakeoff,
  Soup,
  Wifi,
} from "lucide-react";
import { Panel, panelCard } from "@/components/panel";
import { CabinBagIcon } from "@/features/flights/components/cabin-bag-icon";
import type { Offer } from "@/features/flights/types";

const FARE_RULES: {
  title: string;
  rules: { lead?: string; text: string }[];
}[] = [
  {
    title: "No-Show Policy",
    rules: [
      {
        text: "On some airlines, changes are not permitted in case of a no-show.",
      },
      { text: "Such tickets have no value and cannot be refunded." },
    ],
  },
  {
    title: "Visa Requirements",
    rules: [
      { text: "Ensure you have a valid visa before international travel." },
      {
        text: "We will not be held liable by airport authorities if visa requirements are not met.",
      },
    ],
  },
  {
    title: "Route & Destination Restrictions",
    rules: [
      {
        lead: "Kuala Lumpur:",
        text: "Tickets must not exceed 14 days. Stays may be shorter but cannot be longer than 14 days.",
      },
      {
        lead: "Egypt Air:",
        text: "One-way bookings are not permitted. Only return (round-trip) tickets are allowed.",
      },
    ],
  },
  {
    title: "Health Advisory",
    rules: [
      {
        text: "If you or anyone accompanying you has a serious health condition, please contact us before booking.",
      },
    ],
  },
  {
    title: "Insurance Policy",
    rules: [
      {
        text: "In case of cancellation, the amount paid for insurance is non-refundable.",
      },
      {
        text: "This applies when insurance is purchased alongside a ticket.",
      },
    ],
  },
  {
    title: "Refund Processing",
    rules: [{ text: "Refunds will be processed within 6–8 weeks." }],
  },
  {
    title: "Infant Travel Policy",
    rules: [
      {
        text: "A maximum of one infant is allowed to travel with one accompanying adult.",
      },
    ],
  },
];

/** Baggage, services and rules that come with the fare. */
export function FareInfo({ offer }: { offer: Offer }) {
  const { cabinBagKg, checkedBag } = offer;
  const services = [
    { name: "Complimentary Meals", Icon: Soup },
    { name: "In-flight Entertainment", Icon: PlaneTakeoff },
    ...(offer.hasWifi ? [{ name: "Wi-Fi Access", Icon: Wifi }] : []),
    { name: "Charging Ports Available", Icon: BatteryCharging },
  ];
  const row = "flex h-[30px] items-center gap-2 text-body";

  return (
    <div data-step="extras" className="flex flex-col gap-3">
      <Panel
        title="Included Baggage Allowance"
        note="Per traveller"
        collapsible
      >
        <ul className={`${panelCard} px-3 py-[7px]`}>
          <li className={row}>
            <CabinBagIcon className="size-4" />
            <span className="flex-1">1 Cabin baggage</span>
            <span className="font-medium text-ink">Up to {cabinBagKg}kg</span>
          </li>
          <li className={row}>
            <Luggage aria-hidden="true" className="size-4" />
            <span className="flex-1">
              {checkedBag
                ? `${checkedBag.count} Checked Baggages`
                : "Checked baggage"}
            </span>
            <span className="font-medium text-ink">
              {checkedBag ? `Up to ${checkedBag.kg}kg` : "Not included"}
            </span>
          </li>
        </ul>
      </Panel>

      <Panel title="Onboard Services" collapsible>
        <ul className={`${panelCard} px-3 py-[7px]`}>
          {services.map(({ name, Icon }) => (
            <li key={name} className={row}>
              <Icon aria-hidden="true" className="size-4" />
              {name}
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Fare Rules" collapsible>
        <ol className={`${panelCard} flex flex-col gap-3 px-4 py-3`}>
          {FARE_RULES.map(({ title, rules }, index) => (
            <li key={title}>
              <h3 className="text-[13px] font-medium">
                {index + 1}. {title}
              </h3>
              <ul className="mt-1 list-disc pl-4 text-xs leading-4 text-body marker:text-muted">
                {rules.map(({ lead, text }) => (
                  <li key={text}>
                    {lead && <span className="font-medium">{lead} </span>}
                    {text}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}
