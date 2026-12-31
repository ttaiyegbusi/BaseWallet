"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useRef } from "react";
import { fieldPill } from "@/features/search/components/field";
import type { Message, TripChat } from "../types";
import { MessageBox } from "./message-box";
import { PlannerAvatar } from "./planner-avatar";

function UserMessage({ text, isFirst }: Message & { isFirst: boolean }) {
  return (
    <li
      className={`ml-10 self-end rounded-2xl rounded-br-none bg-brand-soft px-4 py-2.5 wrap-anywhere text-title ${isFirst ? "trip-ask" : ""}`}
    >
      <span className="sr-only">You: </span>
      {text}
    </li>
  );
}

function PlannerMessage({ text, question }: Message) {
  return (
    <li className="flex gap-2.5 transition duration-300 ease-glide starting:translate-y-1 starting:opacity-0">
      <PlannerAvatar />
      <div className="min-w-0 pt-1.5 leading-6 text-body">
        <span className="sr-only">Planner: </span>
        {text && <p>{text}</p>}
        {question && (
          <p className={`font-medium text-ink ${text ? "mt-1.5" : ""}`}>
            {question}
          </p>
        )}
      </div>
    </li>
  );
}

function Thinking() {
  return (
    <li className="trip-thinking flex items-center gap-2.5 text-muted transition-opacity duration-300">
      <PlannerAvatar />
      <span className="sr-only">The planner is writing</span>
      <span aria-hidden="true" className="flex gap-1">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            style={{ animationDelay: `${delay}ms` }}
            className="size-1.5 animate-bounce rounded-full bg-brand-line motion-reduce:animate-none"
          />
        ))}
      </span>
    </li>
  );
}

interface ChatPanelProps {
  chat: TripChat;
  onSend: (text: string) => void;
  /** The flight that is open, for asking about it. */
  flightTag?: { name: string; onRemove: () => void };
}

/** The conversation with the planner, and the box to answer in. */
export function ChatPanel({ chat, onSend, flightTag }: ChatPanelProps) {
  const { messages, isThinking, replies } = chat;
  const listRef = useRef<HTMLDivElement>(null);

  // Keeps the newest message in view.
  useEffect(() => {
    const list = listRef.current;
    list?.scrollTo({ top: list.scrollHeight });
  }, [messages.length, isThinking, replies]);
  // Also while the box below it grows.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let height = list.clientHeight;
    const observer = new ResizeObserver(() => {
      const wasAtEnd = list.scrollHeight - list.scrollTop - height < 8;
      height = list.clientHeight;
      if (wasAtEnd) list.scrollTop = list.scrollHeight;
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      aria-label="Chat with the trip planner"
      className="trip-chat flex h-full min-h-0 flex-col rounded-3xl bg-white text-sm"
    >
      <div
        ref={listRef}
        tabIndex={0}
        className="relative min-h-0 flex-1 overflow-y-auto rounded-t-3xl p-4"
      >
        <ol role="log" className="flex flex-col gap-4">
          {messages.map((message, index) =>
            message.from === "user" ? (
              <UserMessage key={index} isFirst={index === 0} {...message} />
            ) : (
              <PlannerMessage key={index} {...message} />
            ),
          )}
          {isThinking && <Thinking />}
        </ol>
      </div>
      <div className="shrink-0 px-2 pb-2">
        {replies.length > 0 && (
          <ul aria-label="Quick replies" className="flex flex-wrap gap-2 p-2">
            {replies.map((reply) => (
              <li key={reply}>
                <button
                  type="button"
                  onClick={() => onSend(reply)}
                  className={`${fieldPill} text-brand-text`}
                >
                  {reply}
                </button>
              </li>
            ))}
          </ul>
        )}
        <MessageBox
          label="Message to the trip planner"
          placeholder={
            flightTag ? "Ask for an earlier or cheaper flight" : "Ask anything"
          }
          tag={flightTag}
          rows={2}
          isBusy={isThinking}
          onSend={onSend}
          sendLabel="Send"
          sendClassName="w-9"
          sendButton={<ArrowUp aria-hidden="true" className="size-4" />}
        />
        <p className="px-2 pt-2 pb-1 text-center text-xs text-muted">
          Sample version. Answers, stays and prices are examples.
        </p>
      </div>
    </section>
  );
}
