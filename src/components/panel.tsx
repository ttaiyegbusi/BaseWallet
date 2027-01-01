import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

interface PanelProps {
  title: ReactNode;
  /** Text or a link on the right of the title. */
  note?: ReactNode;
  /** Adds an arrow that hides and shows the content. */
  collapsible?: boolean;
  /** Hides the content until the arrow is pressed. */
  startsClosed?: boolean;
  children: ReactNode;
}

const PANEL = "rounded-2xl border border-panel-line bg-panel p-0.5 text-sm";
const TITLE_BAR = "flex min-h-[34px] items-center justify-between gap-2 px-3";

/** A grey card with a title bar. The children sit on it as white cards. */
export function Panel({
  title,
  note,
  collapsible,
  startsClosed,
  children,
}: PanelProps) {
  const noteText = note && (
    <span className="text-[13px] text-muted">{note}</span>
  );

  if (collapsible) {
    return (
      <details
        open={!startsClosed}
        className={`group/panel ${PANEL} open:pb-1`}
      >
        <summary
          className={`${TITLE_BAR} cursor-pointer list-none rounded-2xl [&::-webkit-details-marker]:hidden`}
        >
          <h2 className="flex-1 font-medium">{title}</h2>
          {noteText}
          <ChevronDown
            aria-hidden="true"
            className="size-4 text-muted transition-transform group-not-open/panel:-rotate-90"
          />
        </summary>
        {children}
      </details>
    );
  }

  return (
    <section className={`${PANEL} relative pb-1`}>
      <div className={TITLE_BAR}>
        <h2 className="font-medium">{title}</h2>
        {noteText}
      </div>
      {children}
    </section>
  );
}

/** The white card inside a panel. */
export const panelCard = "rounded-[14px] bg-white";
