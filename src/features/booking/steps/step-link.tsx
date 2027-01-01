"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { playStepMove } from "./step-move";

interface StepLinkProps extends ComponentProps<typeof Link> {
  href: string;
}

/**
 * A link to another booking step, with the move between them. The step is
 * loaded ahead, so the move can start at once. Works as usual on other pages.
 */
export function StepLink(props: StepLinkProps) {
  const router = useRouter();
  const { href } = props;
  return (
    <Link
      prefetch
      {...props}
      onNavigate={(event) => {
        if (playStepMove(href, () => router.push(href))) event.preventDefault();
      }}
    />
  );
}
