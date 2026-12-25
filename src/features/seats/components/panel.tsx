import type { ReactNode } from "react";

interface PanelProps {
  title: string;
  note?: string;
  children: ReactNode;
}

/** A grey card with a title bar. The children sit on it as white cards. */
export function Panel({ title, note, children }: PanelProps) {
  return (
    <section className="rounded-2xl border border-panel-line bg-panel p-0.5 pb-1 text-sm">
      <div className="flex h-[34px] items-center justify-between px-3">
        <h2 className="font-medium">{title}</h2>
        {note && <span className="text-[13px] text-muted">{note}</span>}
      </div>
      {children}
    </section>
  );
}
