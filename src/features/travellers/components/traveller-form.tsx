"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Checkbox } from "@/components/checkbox";
import { Panel, panelCard } from "@/components/panel";
import { useBookingDraft } from "@/features/booking/draft-provider";
import { continueButton } from "@/features/booking/components/price-overview";
import { playStepMove } from "@/features/booking/steps/step-move";
import { useTravellers } from "@/features/booking/use-travellers";
import { departDateOf, lastDateOf } from "@/features/flights/search";
import type { FlightSearch } from "@/features/flights/types";
import type { Contact, Traveller } from "../types";
import { validateTravellers } from "../validate";
import { PhoneField, TextField } from "./fields";
import { TravellerFields } from "./traveller-fields";

interface TravellerFormProps {
  /** Lets a button outside the form submit it. */
  formId: string;
  search: FlightSearch;
  nextHref: string;
}

export function TravellerForm({
  formId,
  search,
  nextHref,
}: TravellerFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const { draft, updateDraft } = useBookingDraft();
  const { contact } = draft;
  const travellers = useTravellers(search);
  const departDate = departDateOf(search);
  // Counts attempts to continue. Messages stay hidden until the first one.
  const [attempts, setAttempts] = useState(0);

  const problems = validateTravellers(
    contact,
    travellers,
    departDate,
    lastDateOf(search),
  );
  const errors = attempts > 0 ? problems : {};

  useEffect(
    () => router.prefetch(nextHref, { kind: "full" }),
    [router, nextHref],
  );

  useEffect(() => {
    if (attempts === 0) return;
    formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [attempts]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (Object.keys(problems).length > 0) {
      setAttempts((count) => count + 1);
      return;
    }
    const goOn = () => router.push(nextHref);
    if (!playStepMove(nextHref, goOn)) goOn();
  }

  const changeContact = (change: Partial<Contact>) =>
    updateDraft((current) => ({ contact: { ...current.contact, ...change } }));
  const changeTraveller = (traveller: Traveller, change: Partial<Traveller>) =>
    updateDraft(({ travellers: typedIn }) => ({
      travellers: {
        ...typedIn,
        [traveller.id]: {
          ...(typedIn[traveller.id] ?? traveller),
          ...change,
        },
      },
    }));

  return (
    <form
      ref={formRef}
      id={formId}
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-3"
    >
      <Panel title="Contact information" note="For all Travellers">
        <div className={`${panelCard} p-3 pb-4`}>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label="Email Address"
              type="email"
              autoComplete="email"
              placeholder="Enter email address"
              value={contact.email}
              error={errors["contact.email"]}
              onChange={(email) => changeContact({ email })}
            />
            <PhoneField
              label="Phone Number"
              value={contact.phone}
              error={errors["contact.phone"]}
              onChange={(phone) => changeContact({ phone })}
            />
          </div>
          <label className="mt-3 flex cursor-pointer items-center gap-2.5 rounded-xl bg-canvas p-3 text-[13px] text-body">
            <Checkbox
              checked={contact.noNewsletters}
              onChange={() =>
                changeContact({ noNewsletters: !contact.noNewsletters })
              }
            />
            I do not wish to receive any newsletters about cheap air fares or
            other offers
          </label>
        </div>
      </Panel>

      <Panel title="Traveller information">
        <div className="flex flex-col gap-[3px]">
          {travellers.map((traveller, index) => (
            <TravellerFields
              key={traveller.id}
              traveller={traveller}
              number={index + 1}
              errors={errors}
              departDate={departDate}
              onChange={(change) => changeTraveller(traveller, change)}
            />
          ))}
        </div>
      </Panel>

      <button type="submit" className={continueButton}>
        Continue to Select seat
      </button>
    </form>
  );
}
