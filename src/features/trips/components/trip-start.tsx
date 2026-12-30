"use client";

import { Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useBookingDraft } from "@/features/booking/draft-provider";
import { fieldPill } from "@/features/search/components/field";
import { startChat } from "../chat";
import { moveEnd, moveToPage, useArrival } from "../move";
import { MessageBox } from "./message-box";
import { useTypedExamples } from "./use-typed-examples";

const EXAMPLES = [
  "3 days in Marrakech from Lagos, with good food and markets",
  "A relaxed week in Zanzibar for two of us in March",
  "Dubai with my wife and 2 kids, from Abuja, next month",
  "A long weekend in Accra with 3 friends",
];
const QUICK_IDEAS = [
  "Create a new trip",
  "Inspire me where to go",
  "Plan a road trip",
  "Plan a last-minute escape",
];

/** The tab, the box and the quick ideas on the first page. */
export function TripStart() {
  const router = useRouter();
  const { updateDraft } = useBookingDraft();
  const [leaving, setLeaving] = useState<string>();
  const example = useTypedExamples(EXAMPLES);

  useEffect(() => router.prefetch("/trip-planner/plan"), [router]);

  useArrival();

  function start(text: string) {
    moveToPage("to-chat", () => {
      updateDraft(() => ({ trip: startChat(text) }));
      router.push(`/trip-planner/plan?ask=${encodeURIComponent(text)}`);
    });
    return moveEnd();
  }

  function startWithWords(text: string) {
    setLeaving(text);
    void start(text).then(() => setLeaving(undefined));
  }

  /** The pressed idea itself becomes the first message. */
  function startWithIdea(idea: string, { classList }: HTMLElement) {
    classList.add("trip-ask");
    void start(idea).then(() => classList.remove("trip-ask"));
  }

  return (
    <div className="mx-auto max-w-[760px] pt-4 sm:pt-5">
      {/* Looks like the chosen tab on the flight search. */}
      <p className="trip-tab flex h-9 w-fit items-center rounded-t-xl bg-brand-faint px-4 text-sm font-medium text-ink">
        <span className="-translate-y-0.5">Trip Planner</span>
      </p>
      <MessageBox
        label="Describe your trip"
        placeholder={example}
        rows={3}
        hasTab
        leaving={leaving}
        onSend={startWithWords}
        sendClassName="px-4"
        sendButton={
          <>
            Start planning
            <Send aria-hidden="true" className="size-4" />
          </>
        }
      />
      <ul
        aria-label="Quick ideas"
        className="trip-ideas mt-4 flex flex-wrap justify-center gap-2"
      >
        {QUICK_IDEAS.map((idea) => (
          <li key={idea}>
            <button
              type="button"
              onClick={(event) => startWithIdea(idea, event.currentTarget)}
              className={fieldPill}
            >
              {idea}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
