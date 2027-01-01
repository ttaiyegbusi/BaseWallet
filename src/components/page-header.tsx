import type { ReactNode } from "react";
import { Sky } from "./sky";

interface PageHeaderProps {
  title: string;
  description: ReactNode;
  /** Shown under the description, still on the sky. */
  children?: ReactNode;
}

/** The sky and title at the top of a page. */
export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div className="relative isolate">
      <Sky />
      <div data-step="title" className="px-4 pt-[60px] text-center">
        <h1 className="text-[42px] leading-[50px] font-semibold tracking-[-0.01em] text-title">
          {title}
        </h1>
        <div className="mt-1.5 text-base text-body">{description}</div>
      </div>
      {children}
    </div>
  );
}
