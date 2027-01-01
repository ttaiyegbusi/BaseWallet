interface CloudProps {
  /** How far down it is, and anything else. */
  className: string;
}

export function LeftCloud({ className }: CloudProps) {
  return (
    <svg
      viewBox="0 232 350 78"
      aria-hidden="true"
      className={`absolute left-0 h-[78px] w-[350px] ${className}`}
    >
      <path
        className="fill-(--sky-cloud,#fff)"
        d="M0 237c40-10 95-8 126 25 38-7 82 0 91 26 45 5 90 9 130 15-90 0-180 6-347 6Z"
      />
      <path
        className="fill-(--sky-cloud-shade,#f6f9fe)"
        d="M0 254c40-4 74 0 92 19 38-6 66 2 69 21 20 1 40 2 60 6-70-2-90 9-150 10-25 0-48-1-71-3Z"
      />
    </svg>
  );
}

export function RightCloud({ className }: CloudProps) {
  return (
    <svg
      viewBox="1120 144 296 79"
      aria-hidden="true"
      className={`absolute right-0 h-[79px] w-[296px] ${className}`}
    >
      <path
        className="fill-(--sky-cloud,#fff)"
        d="M1160 221c18-5 32-9 47-11 6-32 50-45 78-20 10-28 28-46 46-46 16 0 28 7 35 16 18-3 32 5 29 17 6-14 12-21 21-25v71h-256Z"
      />
      <path
        className="fill-(--sky-cloud-shade,#f6f9fe)"
        d="M1228 223c4-22 26-31 46-24 28-22 74-30 96-8 14-9 30-11 46-7v39Z"
      />
      <ellipse
        cx="1131"
        cy="221.5"
        rx="11"
        ry="1.5"
        className="fill-(--sky-cloud,#fff)"
      />
    </svg>
  );
}

/** Sits behind the page title. Its parent needs `relative isolate`. */
export function Sky() {
  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[330px] rounded-t-[40px] bg-linear-to-b from-[#afd4fa] from-10% via-[#dcebfc] via-60% to-canvas"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 hidden h-[330px] overflow-hidden md:block"
      >
        <LeftCloud className="top-[164px]" />
        <RightCloud className="top-[76px]" />
      </div>
    </>
  );
}
