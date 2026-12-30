import Image from "next/image";
import { AIRPORTS } from "@/features/flights/places";
import type { AirportCode } from "@/features/flights/types";
import { cityOf } from "../describe";

/**
 * The map is public/illustrations/world-map.svg, drawn from Natural Earth's
 * free map data. It is a square world in the usual web map projection.
 */
const MAP_SIZE = 4_000;
/** Closer than this and the coast looks rough. */
const MIN_WIDTH = 270;
const RATIO = 2.2;

function toMap(airport: AirportCode): { x: number; y: number } {
  const [latitude, longitude] = AIRPORTS[airport].position;
  const angle = Math.PI / 4 + (latitude * Math.PI) / 360;
  return {
    x: ((longitude + 180) / 360) * MAP_SIZE,
    y: MAP_SIZE / 2 - (MAP_SIZE / (2 * Math.PI)) * Math.log(Math.tan(angle)),
  };
}

interface RouteMapProps {
  from: AirportCode;
  to: AirportCode;
}

/** A map with a dashed line from one city to the other. */
export function RouteMap({ from, to }: RouteMapProps) {
  const start = toMap(from);
  const end = toMap(to);
  const width = Math.max(
    MIN_WIDTH,
    Math.abs(end.x - start.x) * 1.7,
    Math.abs(end.y - start.y) * 1.9 * RATIO,
  );
  const height = width / RATIO;
  const left = (start.x + end.x - width) / 2;
  const top = (start.y + end.y - height) / 2;

  /** In hundredths of the box. */
  const place = ({ x, y }: { x: number; y: number }) => ({
    x: ((x - left) / width) * 100,
    y: ((y - top) / height) * 100,
  });
  const a = place(start);
  const b = place(end);
  // Bends the line a little, to the side with more room for it.
  const middle = {
    x: (a.x + b.x) / 2 + (b.y - a.y) * 0.12,
    y: (a.y + b.y) / 2 - Math.abs(b.x - a.x) * 0.25,
  };
  const scale = MAP_SIZE / width;

  return (
    <div
      role="img"
      aria-label={`Map of the route from ${cityOf(from)} to ${cityOf(to)}`}
      style={{ aspectRatio: RATIO }}
      className="relative overflow-hidden rounded-2xl bg-[#d3e7fc]"
    >
      <Image
        src="/illustrations/world-map.svg"
        alt=""
        width={MAP_SIZE}
        height={MAP_SIZE}
        style={{
          width: `${scale * 100}%`,
          left: `${(-left / width) * 100}%`,
          top: `${(-top / height) * 100}%`,
        }}
        className="absolute h-auto max-w-none"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <path
          d={`M${a.x} ${a.y}Q${middle.x} ${middle.y} ${b.x} ${b.y}`}
          vectorEffect="non-scaling-stroke"
          className="fill-none stroke-brand stroke-2 [stroke-dasharray:6_6]"
        />
      </svg>
      {[
        { code: from, at: a, other: b },
        { code: to, at: b, other: a },
      ].map(({ code, at, other }) => (
        <span
          key={code}
          style={{ left: `${at.x}%`, top: `${at.y}%` }}
          className="absolute size-0"
        >
          <span
            className={`absolute -top-1.5 -left-1.5 size-3 rounded-full border-2 border-white shadow ${code === to ? "bg-brand" : "bg-title"}`}
          />
          <span
            className={`absolute left-0 -translate-x-1/2 rounded-full bg-white px-2.5 py-1 text-xs font-medium whitespace-nowrap shadow-sm ${at.y < other.y ? "bottom-3" : "top-3"}`}
          >
            {cityOf(code)}
          </span>
        </span>
      ))}
    </div>
  );
}
