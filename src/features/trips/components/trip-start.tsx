"use client";

import { Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useBookingDraft } from "@/features/booking/draft-provider";
import { fieldPill } from "@/features/search/components/field";
import { startChat } from "../chat";
import { MessageBox } from "./message-box";
import { PlannerAvatar } from "./planner-avatar";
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

/** The greeting, the box and the quick ideas on the first page. */
export function TripStart() {
  const router = useRouter();
  const { updateDraft } = useBookingDraft();
  const example = useTypedExamples(EXAMPLES);

  useEffect(() => router.prefetch("/trip-planner/plan"), [router]);

  function start(text: string) {
    updateDraft(() => ({ trip: startChat(text) }));
    router.push(`/trip-planner/plan?ask=${encodeURIComponent(text)}`);
  }

  return (
    <div className="mx-auto max-w-[760px]">
      <div className="mb-3 flex items-end gap-2">
        <PlannerAvatar />
        <p className="rounded-2xl rounded-bl-none bg-white px-4 py-2.5 text-sm text-ink shadow-[0_4px_16px_rgb(28_54_85/0.06)] sm:text-base">
          Hi, what kind of trip would you like?
        </p>
      </div>
      <MessageBox
        label="Describe your trip"
        placeholder={example}
        rows={3}
        onSend={start}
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
        className="mt-4 flex flex-wrap justify-center gap-2"
      >
        {QUICK_IDEAS.map((idea) => (
          <li key={idea}>
            <button
              type="button"
              onClick={() => start(idea)}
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
