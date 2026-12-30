import { LogoMark } from "@/components/logo";

/** The round picture beside what the planner says. */
export function PlannerAvatar() {
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-white"
    >
      <LogoMark className="h-[18px] w-[13px]" />
    </span>
  );
}
