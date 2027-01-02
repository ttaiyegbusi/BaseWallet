import { type ReactNode, useId } from "react";
import type { AirlineId } from "../types";

/** Needs an id of its own, as a copy on a hidden part of the page is empty. */
function SouthwestHeart() {
  const id = useId();
  return (
    <>
      <clipPath id={id}>
        <path d="M18 31C9 25 4 19 4 12.500 4 8 7.300 5 11.200 5c3 0 5.500 1.700 6.800 4.300C19.300 6.700 21.800 5 24.800 5 28.700 5 32 8 32 12.500 32 19 27 25 18 31Z" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <path fill="#d5202c" d="M0 0h36v36H0z" />
        <path fill="#304cb2" d="m-3 9 25 26H-3Z" />
        <path fill="#fff" d="m-3 8 26 27h3L-3 5Z" />
        <path fill="#ffbf27" d="M17 0h19v19Z" />
        <path fill="#fff" d="m15 0 21 21v-3L18 0Z" />
      </g>
    </>
  );
}

// Redrawn from the designs. Replace them with each airline's own files.
const LOGOS: Record<AirlineId, ReactNode> = {
  "air-france": <path fill="#d5202c" d="M10 26 19.500 8h8.500L19 26Z" />,
  southwest: <SouthwestHeart />,
  klm: (
    <g fill="#00a1de">
      <circle cx="18" cy="8" r="2" />
      <circle cx="10" cy="11" r="2" />
      <circle cx="26" cy="11" r="2" />
      <path d="M7 15h4l2 4h2l1-6h4l1 6h2l2-4h4l-3 9H10Z" />
      <path d="M10 26h16v2.500H10z" />
    </g>
  ),
  united: (
    <>
      <rect x="4" y="4" width="28" height="28" rx="6" fill="#1414d2" />
      <g fill="none" stroke="#fff" strokeWidth="1.300">
        <circle cx="18" cy="18" r="9" />
        <path d="M18 9c-7 5-7 13 0 18M18 9c7 5 7 13 0 18M18 9v18M9.500 15c5 3 12 3 17 0M9.500 21c5 3 12 3 17 0" />
      </g>
    </>
  ),
  lufthansa: (
    <>
      <circle cx="18" cy="18" r="13" fill="#ffad00" />
      <g fill="none" stroke="#05164d" strokeLinecap="round">
        <circle cx="18" cy="18" r="13" strokeWidth="1.500" />
        <path
          strokeWidth="1.800"
          d="M9 24c5-1 8-3 10-6l7-6M19 18l7-3M18 19l6-1M12 18l7 0"
        />
      </g>
    </>
  ),
  american: (
    <>
      <path fill="#0f7ac1" d="M6 5h7.500c2 0 3 1 4 3l3.500 7-5 1Z" />
      <path fill="#b9c4cc" d="m16 16 5-1 2 4-5 1.500Z" />
      <path
        fill="#d5202c"
        d="m18 20.500 5-1.500 7 12h-7.500c-1.500 0-2.500-1-3-3Z"
      />
    </>
  ),
  "virgin-atlantic": (
    <path
      fill="#e10a0a"
      d="M4 27c8-3 14-9 18-19h9c-2 10-6 16-12 19-4 1.500-9 1.500-15 0Z"
    />
  ),
  ethiopian: (
    <>
      <path fill="#5a9a3b" d="M9 22C18 20 26 15 32 6c0 8-6 15-19 18Z" />
      <path fill="#fcc917" d="M6 25.500c10-1 18-4 24-10-2 7-9 11-21 12Z" />
      <path fill="#d5202c" d="M4 29c9 1 17-1 23-5-4 6-12 9-23 5Z" />
    </>
  ),
  "air-peace": (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path stroke="#c2403a" strokeWidth="1.500" d="M26 10a12 12 0 1 0 2 15" />
      <path
        stroke="#28408f"
        strokeWidth="1.500"
        d="M7 21c4 1 7-1 10-5 2-3 6-3 7 0l8-5c-1 5-4 9-9 10-4 1-6 4-10 4l3-3c-3 1-6 1-9-1Z"
      />
    </g>
  ),
  "royal-air-maroc": (
    <g fill="#c1272d">
      <path d="m18 5 1.300 3.200 3.400.2-2.600 2.200.8 3.300L18 12l-2.900 1.900.8-3.300-2.600-2.200 3.400-.2Z" />
      <path d="M6 17c4 4 8 4 12-1 4 5 8 5 12 1-2 5-5 6-8 6h-8c-3 0-6-1-8-6Z" />
      <path d="M6 26h24v1.500H6zM9 29h18v1.500H9z" />
    </g>
  ),
  "british-airways": (
    <>
      <path fill="#eb2226" d="M9 13c8 0 15 1 23 6-6-2-12-3-18-3Z" />
      <path fill="#075aaa" d="M4 19c9-2 18-2 28 0-9 0-15 1-20 4Z" />
    </>
  ),
};

interface AirlineLogoProps {
  airline: AirlineId;
  className?: string;
}

/** Always shown next to the airline's name, so it is hidden from readers. */
export function AirlineLogo({ airline, className }: AirlineLogoProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 36 36" className={className}>
      {LOGOS[airline]}
    </svg>
  );
}
