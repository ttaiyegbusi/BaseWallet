/** Only the "B". */
export function LogoMark({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 34"
      className={`fill-current ${className}`}
    >
      <path d="M1 0h13c6 0 9 4 8.7 9-.2 2.5-1 4.5-2.7 6C14 12 7 10.3 0 10.300V1a1 1 0 0 1 1-1Z" />
      <path d="M0 15.500c10 .3 18 4.5 24 12L21 31C15 24 8 20.5 0 20.500Z" />
      <path d="M0 26c7 0 12 2.5 16 7-2 1.3-5 1.3-7 .5-3-2-6-3-9-3Z" />
    </svg>
  );
}

export function Logo() {
  return (
    <span
      role="img"
      aria-label="Basewallet"
      className="flex items-end text-brand"
    >
      <LogoMark className="mb-[3px] h-6 w-[17px]" />
      <span
        aria-hidden="true"
        className="text-[27px] leading-8 font-semibold tracking-[-0.045em]"
      >
        asewallet
      </span>
    </span>
  );
}
