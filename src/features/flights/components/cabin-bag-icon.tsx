/** Matches the line icons from lucide, which has no upright cabin bag. */
export function CabinBagIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M9 6V3h6v3M8 20v2M16 20v2M9.500 10v6M14.500 10v6" />
      <rect x="5" y="6" width="14" height="14" rx="3" />
    </svg>
  );
}
