import type { ReactNode } from "react";

interface ColumnsProps {
  children: ReactNode;
  aside: ReactNode;
}

/** A wide and a narrow column, stacked on small screens. */
export function Columns({ children, aside }: ColumnsProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:gap-6">
      <div data-step="main" className="flex min-w-0 flex-1 flex-col gap-3">
        {children}
      </div>
      <aside className="flex shrink-0 flex-col gap-3 lg:w-[359px]">
        {aside}
      </aside>
    </div>
  );
}
