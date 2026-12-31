"use client";

import { Mic, Paperclip, Plane, Square, X } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import {
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  useState,
} from "react";
import { useDictation } from "../use-dictation";

const MAX_LENGTH = 500;
const roundButton =
  "flex size-9 shrink-0 items-center justify-center rounded-full transition-colors";

interface MessageBoxProps {
  label: string;
  placeholder: string;
  rows: number;
  /** Leaves the top left corner square, for a tab above it. */
  hasTab?: boolean;
  /** Words on their way to the chat. They stay in the box until it leaves. */
  leaving?: string;
  /** What the message is about, above the text. */
  tag?: { name: string; onRemove: () => void };
  /** While the planner is answering. */
  isBusy?: boolean;
  onSend: (text: string) => void;
  sendButton: ReactNode;
  sendLabel?: string;
  sendClassName: string;
}

/** The white box with the soft blue border, for writing to the planner. */
export function MessageBox({
  label,
  placeholder,
  rows,
  hasTab = false,
  leaving,
  tag,
  isBusy = false,
  onSend,
  sendButton,
  sendLabel,
  sendClassName,
}: MessageBoxProps) {
  const [text, setText] = useState("");
  const { canListen, isListening, problem, toggle } = useDictation(setText);
  const canSend = text.trim().length > 0 && !isBusy;

  function send() {
    if (!canSend) return;
    onSend(text.trim());
    setText("");
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    send();
  }

  function handleKeyDown(event: KeyboardEvent) {
    // Enter also confirms a word in some languages.
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      event.nativeEvent.isComposing
    )
      return;
    event.preventDefault();
    send();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`trip-box relative rounded-3xl border-[6px] border-brand-faint bg-white p-2.5 ${hasTab ? "rounded-tl-none" : ""}`}
    >
      <MotionConfig reducedMotion="user">
        <AnimatePresence initial={false}>
          {tag && (
            // Opens in step with the flight panel, so the box doesn't jump.
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: "spring", visualDuration: 0.42, bounce: 0 }}
              className="overflow-hidden"
            >
              <p className="mb-2.5 flex w-fit max-w-full items-center gap-1.5 rounded-full bg-brand-soft py-1 pr-1 pl-3 text-[13px] font-medium text-brand-text">
                <Plane aria-hidden="true" className="size-3.5 shrink-0" />
                <span className="sr-only">About your flight: </span>
                <span className="truncate">{tag.name}</span>
                <button
                  type="button"
                  aria-label="Don't ask about this flight"
                  onClick={tag.onRemove}
                  className="flex size-6 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-brand-line"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
      <textarea
        aria-label={label}
        rows={rows}
        value={text}
        maxLength={MAX_LENGTH}
        placeholder={leaving ? "" : placeholder}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={handleKeyDown}
        // Phones zoom in on a field with smaller text.
        className="block w-full resize-none rounded-2xl bg-canvas px-4 py-3 text-base leading-6 text-ink outline-none placeholder:text-muted focus-visible:ring-1 focus-visible:ring-brand sm:text-[15px]"
      />
      {leaving && (
        <p
          aria-hidden="true"
          className="trip-ask absolute top-[22px] left-[26px] line-clamp-3 max-w-[calc(100%-52px)] text-base leading-6 wrap-anywhere text-ink sm:text-[15px]"
        >
          {leaving}
        </p>
      )}
      <div className="mt-2.5 flex items-center gap-2">
        <button
          type="button"
          disabled
          aria-label="Attach a file"
          title="Attaching files isn't built yet"
          className={`${roundButton} bg-canvas text-muted`}
        >
          <Paperclip aria-hidden="true" className="size-4" />
        </button>
        <p role="status" className="min-w-0 flex-1 text-xs text-body">
          {isListening ? "Listening…" : problem}
        </p>
        {canListen && (
          <button
            type="button"
            aria-label={isListening ? "Stop listening" : "Speak"}
            aria-pressed={isListening}
            onClick={toggle}
            className={`${roundButton} ${isListening ? "bg-brand-soft text-brand" : "bg-canvas text-body hover:bg-panel"}`}
          >
            {isListening ? (
              <Square aria-hidden="true" className="size-3.5 fill-current" />
            ) : (
              <Mic aria-hidden="true" className="size-4" />
            )}
          </button>
        )}
        <button
          type="submit"
          aria-label={sendLabel}
          disabled={!canSend && !leaving}
          className={`flex h-9 shrink-0 items-center justify-center gap-2 rounded-full bg-brand text-sm font-medium text-white transition duration-150 active:scale-95 disabled:scale-100 disabled:bg-panel disabled:text-seat-taken ${sendClassName}`}
        >
          {sendButton}
        </button>
      </div>
    </form>
  );
}
