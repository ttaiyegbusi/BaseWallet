"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useBookingDraft } from "@/features/booking/draft-provider";
import { today } from "@/features/flights/time";
import { type ChatAction, chatReducer, startChat } from "../chat";
import { moveEnd, moveWithin, useArrival, useMoveBack } from "../move";
import type { TripChat } from "../types";
import { ChatPanel } from "./chat-panel";
import { TripChecklist } from "./trip-checklist";
import { TripPlan } from "./trip-plan";

/** How long the planner seems to write. The real AI takes its own time. */
const ANSWER_MS = 900;

type View = "chat" | "trip";
const VIEWS: { view: View; name: string }[] = [
  { view: "chat", name: "Chat" },
  { view: "trip", name: "Your trip" },
];

interface WorkspaceProps {
  chat: TripChat;
  dispatch: (action: ChatAction) => void;
}

function Workspace({ chat, dispatch }: WorkspaceProps) {
  const { isThinking, isPlanned } = chat;
  // Only phones show one at a time.
  const [view, setView] = useState<View>(isPlanned ? "trip" : "chat");
  const [isPlanShown, setIsPlanShown] = useState(isPlanned);
  const [isListFull, setIsListFull] = useState(false);
  const finishList = useCallback(() => setIsListFull(true), []);

  useArrival();
  useMoveBack();
  useEffect(() => {
    if (!isPlanned || isPlanShown) return;
    // Phones go to the checklist first, to see its circle close.
    const isBehindChat = matchMedia("(max-width: 1023px)").matches;
    if (isBehindChat) {
      moveWithin("to-plan", () => setView("trip"));
    }
  }, [isPlanned, isPlanShown]);
  useEffect(() => {
    if (isPlanned && isListFull && !isPlanShown) {
      moveWithin("to-plan", () => setIsPlanShown(true));
    } else if (!isPlanned && isPlanShown) {
      // The same trip was started again.
      moveWithin("to-plan", () => {
        setIsPlanShown(false);
        setIsListFull(false);
      });
    }
  }, [isPlanned, isListFull, isPlanShown]);

  useEffect(() => {
    if (!isThinking) return;
    let timer: ReturnType<typeof setTimeout>;
    let isOver = false;
    // The first answer waits for the chat to come in.
    void moveEnd().then(() => {
      if (isOver) return;
      timer = setTimeout(
        () => dispatch({ type: "answer", today: today() }),
        ANSWER_MS,
      );
    });
    return () => {
      isOver = true;
      clearTimeout(timer);
    };
  }, [isThinking, dispatch]);

  const hiddenOnPhone = (name: View) => (view === name ? "" : "max-lg:hidden");

  return (
    <main className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(300px,400px)] lg:gap-4 lg:p-4">
      <div
        role="group"
        aria-label="Show"
        className="trip-views m-3 mb-0 flex shrink-0 rounded-full bg-white p-1 text-sm font-medium lg:hidden"
      >
        {VIEWS.map(({ view: name, name: label }) => (
          <button
            key={name}
            type="button"
            aria-pressed={view === name}
            onClick={() => setView(name)}
            className="h-9 flex-1 rounded-full text-body transition-colors aria-pressed:bg-brand-soft aria-pressed:text-brand-text"
          >
            {label}
          </button>
        ))}
      </div>
      <div
        className={`trip-side flex min-h-0 flex-col max-lg:flex-1 ${hiddenOnPhone("trip")}`}
      >
        {isPlanShown ? (
          <TripPlan chat={chat} dispatch={dispatch} />
        ) : (
          <div className="flex min-h-0 flex-1 overflow-y-auto max-lg:p-3">
            <TripChecklist
              brief={chat.brief}
              isThinking={isThinking}
              isPlanned={isPlanned}
              onFull={finishList}
              onPlan={() => dispatch({ type: "makePlan", today: today() })}
            />
          </div>
        )}
      </div>
      <div
        className={`min-h-0 max-lg:flex-1 max-lg:p-3 ${hiddenOnPhone("chat")}`}
      >
        <ChatPanel
          chat={chat}
          onSend={(text) => dispatch({ type: "send", text })}
        />
      </div>
    </main>
  );
}

/** The chat for the first message in the address. A reload starts it again. */
export function TripWorkspace() {
  const router = useRouter();
  const ask = useSearchParams().get("ask")?.trim().slice(0, 500) ?? "";
  const { draft, updateDraft } = useBookingDraft();
  const { trip } = draft;
  const isCurrent = trip !== null && trip.ask === ask;

  useEffect(() => router.prefetch("/trip-planner"), [router]);

  useEffect(() => {
    if (!ask) router.replace("/trip-planner");
    else if (!isCurrent) updateDraft(() => ({ trip: startChat(ask) }));
  }, [ask, isCurrent, router, updateDraft]);

  const [dispatch] = useState(
    () => (action: ChatAction) =>
      updateDraft(({ trip: chat }) => ({
        trip: chat && chatReducer(chat, action),
      })),
  );

  if (!ask || !isCurrent) return null;
  return <Workspace key={ask} chat={trip} dispatch={dispatch} />;
}
