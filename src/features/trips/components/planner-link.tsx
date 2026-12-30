"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { moveToPage } from "../move";

/** A link to the planner's first page. From the chat, it plays the way back. */
export function PlannerLink(props: ComponentProps<typeof Link>) {
  const router = useRouter();
  return (
    <Link
      {...props}
      onNavigate={(event) => {
        props.onNavigate?.(event);
        if (location.pathname !== "/trip-planner/plan") return;
        event.preventDefault();
        moveToPage("to-start", () => router.push("/trip-planner"));
      }}
    />
  );
}
