"use client";

import { type ReactNode, useEffect, useRef } from "react";

interface ScrollTargetProps {
  id: string;
  children: ReactNode;
}

/**
 * A part of a page that links can go to with #id. The browser can't do this by
 * itself when the content arrives after the page has opened.
 */
export function ScrollTarget({ id, children }: ScrollTargetProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.location.hash !== `#${id}`) return;
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView();
  }, [id]);

  return (
    <div ref={ref} id={id} tabIndex={-1} className="scroll-mt-4 outline-none">
      {children}
    </div>
  );
}
