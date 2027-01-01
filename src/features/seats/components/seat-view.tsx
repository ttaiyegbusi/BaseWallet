import type { CSSProperties, PointerEvent } from "react";
import { describeView, type SeatView as View } from "../seat-view";
import type { Flight } from "../types";
import "./seat-view.css";

const picture = (name: string) => `/seat-views/${name}.webp`;

const PICTURES = ["sky", "wing", "window", "aisle", "middle", "wall"];

/** Called with the seat map, so a card never opens on an empty picture. */
export function loadSeatViews() {
  for (const name of PICTURES) new Image().src = picture(name);
}

/** Where the screen is in each picture that shows one from straight ahead. */
const SCREENS: Record<"middle" | "wall", CSSProperties> = {
  middle: { left: "34.9%", top: "31.4%", width: "32.5%", height: "33.1%" },
  wall: { left: "41.4%", top: "45%", width: "37.3%", height: "36.5%" },
};

/** Follows the mouse, so the picture has depth. Fingers scroll instead. */
function lookAround(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const { left, top, width, height } =
    event.currentTarget.getBoundingClientRect();
  const { style } = event.currentTarget;
  style.setProperty("--look-x", `${1 - ((event.clientX - left) / width) * 2}`);
  style.setProperty("--look-y", `${1 - ((event.clientY - top) / height) * 2}`);
}

function lookAhead({ currentTarget }: PointerEvent<HTMLElement>) {
  currentTarget.style.setProperty("--look-x", "0");
  currentTarget.style.setProperty("--look-y", "0");
}

function WindowView({ wing }: { wing: number | null }) {
  return (
    <div className="seat-view-mirror">
      <div className="seat-view-glass">
        <div className="seat-view-sky" />
        {wing !== null && (
          <div
            className="seat-view-wing"
            style={{ "--wing": wing } as CSSProperties}
          />
        )}
        <div className="seat-view-blind" />
      </div>
      <div
        className="seat-view-layer"
        style={{ backgroundImage: `url(${picture("window")})` }}
      />
    </div>
  );
}

/** The screen in front of the seat, showing the flight on its way. */
function RouteScreen({
  flight,
  style,
}: {
  flight: Flight;
  style: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 100 56"
      preserveAspectRatio="none"
      className="seat-view-screen"
      style={style}
    >
      <defs>
        <linearGradient id="seat-view-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#16335c" />
          <stop offset="1" stopColor="#2f6fc9" />
        </linearGradient>
      </defs>
      <rect width="100" height="56" fill="url(#seat-view-screen)" />
      <path
        d="M14 30 Q50 4 86 30"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.6"
        strokeWidth="1"
        strokeDasharray="2 2"
      />
      <circle cx="14" cy="30" r="2" fill="#fff" />
      <circle cx="86" cy="30" r="2" fill="#fff" />
      <path
        className="seat-view-plane"
        d="M7 0 1.5-1.2-1.5-6H-3l1.2 5-3.4.2L-6.6-3h-1.2l.8 3-.8 3h1.2l1.4-2.2 3.4.2L-3 6h1.5l3-4.8Z"
        fill="#fff"
      />
      <g fill="#fff" fontSize="11" fontWeight="600" textAnchor="middle">
        <text x="17" y="46">
          {flight.fromCode}
        </text>
        <text x="83" y="46">
          {flight.toCode}
        </text>
      </g>
    </svg>
  );
}

interface SeatViewProps {
  view: View;
  flight: Flight;
}

/** A picture of what someone sees from a seat. */
export function SeatView({ view, flight }: SeatViewProps) {
  const label = describeView(view);
  // The pictures are for the left windows, and for an aisle on the right.
  const isFlipped =
    (view.type === "window" && view.side === "right") ||
    (view.type === "aisle" && view.side === "left");

  return (
    <div
      role="img"
      aria-label={`View from this seat: ${label}`}
      data-flip={isFlipped}
      onPointerMove={lookAround}
      onPointerLeave={lookAhead}
      className="seat-view rounded-xl bg-canvas"
    >
      {view.type === "window" ? (
        <WindowView wing={view.wing} />
      ) : (
        <div className="seat-view-mirror">
          <div
            className="seat-view-cabin"
            style={{ backgroundImage: `url(${picture(view.type)})` }}
          >
            {view.type !== "aisle" && (
              <RouteScreen flight={flight} style={SCREENS[view.type]} />
            )}
          </div>
        </div>
      )}
      <span className="absolute bottom-1.5 left-1.5 rounded-full bg-[rgb(15_19_31/0.5)] px-2 py-0.5 text-[10px] leading-4 font-medium text-white backdrop-blur-md">
        {label}
      </span>
      <span className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-[rgb(15_19_31/0.06)] ring-inset" />
    </div>
  );
}
