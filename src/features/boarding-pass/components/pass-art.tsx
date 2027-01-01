import { useId } from "react";
import { AirlineLogo } from "@/features/flights/components/airline-logo";
import { CABIN_NAMES } from "@/features/flights/components/journey-timeline";
import {
  HEADER_HEIGHT,
  PASS_HEIGHT,
  PASS_OUTLINE,
  PASS_WIDTH,
  TEAR_Y,
  WIND_FADE,
  WIND_LINES,
} from "../pass-shape";
import {
  type BoardingPass,
  hashText,
  seededNumbers,
  type Sky,
} from "../passes";

const LEFT = 26;
const RIGHT = PASS_WIDTH - LEFT;
const MIDDLE = PASS_WIDTH / 2;
const INK = "#0f131f";
const MUTED = "#878ea0";

/** From the top left to the bottom right. White text has to stay readable. */
const SKIES: Record<Sky, { colors: [string, string, string]; sun: string }> = {
  dawn: { colors: ["#1d3f9e", "#5a6fd8", "#b9719f"], sun: "#ffc9a3" },
  day: { colors: ["#1149b0", "#2f7bf0", "#4d9cf5"], sun: "#a9dcff" },
  dusk: { colors: ["#241a66", "#6a45b8", "#c25c7e"], sun: "#ffb27d" },
  night: { colors: ["#0a1440", "#1d3a94", "#3c6ad0"], sun: "#8fa9ff" },
};

/** Smaller letters for a text that is too long for its space. */
const fitSize = (text: string, size: number, width: number) =>
  Math.min(size, width / (text.length * 0.56));

/** Bars that look like a boarding pass code. They can't be scanned. */
function codeBars(pass: BoardingPass): string {
  const next = seededNumbers(hashText(pass.bookingCode + pass.id));
  const unit = 1.4;
  const rowHeight = 5;
  const rows = 12;
  const columns = Math.floor((RIGHT - LEFT) / unit);
  let path = "";
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns;) {
      // The same thick bars close every row, like on the real ones.
      const fromEdge = Math.min(column, columns - column);
      const isEdge = fromEdge < 12;
      const length = isEdge
        ? [5, 1, 1, 1, 2, 2][column % 6]
        : 1 + Math.floor(next() * 3);
      const isDark = isEdge ? fromEdge < 5 || fromEdge % 3 === 0 : next() < 0.5;
      const width = Math.min(length, columns - column);
      if (isDark) {
        path += `M${(LEFT + column * unit).toFixed(1)} ${470 + row * rowHeight}h${(width * unit).toFixed(1)}v${rowHeight}h${(-width * unit).toFixed(1)}Z`;
      }
      column += width;
    }
  }
  return path;
}

interface FieldProps {
  x: number;
  y: number;
  name: string;
  value: string;
  isLast?: boolean;
}

function Field({ x, y, name, value, isLast }: FieldProps) {
  const textAnchor = isLast ? "end" : "start";
  return (
    <>
      <text x={x} y={y} fontSize="11" fill={MUTED} textAnchor={textAnchor}>
        {name}
      </text>
      <text
        x={x}
        y={y + 20}
        fontSize="15"
        fontWeight="600"
        fill={INK}
        textAnchor={textAnchor}
      >
        {value}
      </text>
    </>
  );
}

/** The empty paper. */
export function PassPaper({ pass }: { pass: BoardingPass }) {
  const id = useId();
  const { colors, sun } = SKIES[pass.sky];
  return (
    <svg
      data-pass-layer
      aria-hidden="true"
      viewBox={`0 0 ${PASS_WIDTH} ${PASS_HEIGHT}`}
      className="pass-layer"
    >
      <defs>
        <clipPath id={`${id}paper`}>
          <path d={PASS_OUTLINE} />
        </clipPath>
        <clipPath id={`${id}header`}>
          <path d={`M0 0H${PASS_WIDTH}V${HEADER_HEIGHT}H0Z`} />
        </clipPath>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0.7" y2="1">
          {colors.map((color, index) => (
            <stop key={color} offset={index / 2} stopColor={color} />
          ))}
        </linearGradient>
        <radialGradient id={`${id}sun`} cx="0.86" cy="0.02" r="0.72">
          <stop offset="0" stopColor={sun} stopOpacity="0.6" />
          <stop offset="0.45" stopColor={sun} stopOpacity="0.16" />
          <stop offset="1" stopColor={sun} stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={`${id}wind`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="0"
          y2={HEADER_HEIGHT}
        >
          {WIND_FADE.map(([place, strength]) => (
            <stop
              key={place}
              offset={place}
              stopColor="#fff"
              stopOpacity={strength * 0.16}
            />
          ))}
        </linearGradient>
        <linearGradient id={`${id}body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#f4f7fc" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${id}paper)`}>
        <path
          d={`M0 0H${PASS_WIDTH}V${PASS_HEIGHT}H0Z`}
          fill={`url(#${id}body)`}
        />
        <g clipPath={`url(#${id}header)`}>
          <path
            d={`M0 0H${PASS_WIDTH}V${HEADER_HEIGHT}H0Z`}
            fill={`url(#${id}sky)`}
          />
          <path
            d={`M0 0H${PASS_WIDTH}V${HEADER_HEIGHT}H0Z`}
            fill={`url(#${id}sun)`}
          />
          <path
            d={WIND_LINES}
            fill="none"
            stroke={`url(#${id}wind)`}
            strokeWidth="0.9"
          />
        </g>
      </g>
    </svg>
  );
}

/**
 * Everything printed on the paper. `savePass` draws the same picture into an
 * image, so text can only use the attributes that it reads.
 */
export function PassPrint({ pass }: { pass: BoardingPass }) {
  const { from, to } = pass;
  return (
    <svg
      data-pass-layer
      role="img"
      aria-label={[
        `Boarding pass for ${pass.traveller}`,
        `${pass.airlineName} ${pass.flightNumber}, ${CABIN_NAMES[pass.cabin]}`,
        `${from.city} ${from.date} ${from.time} to ${to.city} ${to.date} ${to.time}`,
        `Boards ${pass.boards}, ${pass.terminal}`,
        pass.seat ? `Seat ${pass.seat}` : "No seat chosen",
        `Booking ${pass.bookingCode}`,
      ].join(". ")}
      viewBox={`0 0 ${PASS_WIDTH} ${PASS_HEIGHT}`}
      className="pass-layer"
    >
      <circle cx={LEFT + 19} cy="45" r="19" fill="#fff" />
      <svg x={LEFT + 6} y="32" width="26" height="26">
        <AirlineLogo airline={pass.airline} />
      </svg>
      <text x={LEFT + 48} y="42" fontSize="15" fontWeight="600" fill="#fff">
        {pass.airlineName}
      </text>
      <text x={LEFT + 48} y="59" fontSize="12" fill="#fff" fillOpacity="0.8">
        {pass.flightNumber}
      </text>
      <text
        x={RIGHT}
        y="50"
        fontSize="12"
        fontWeight="500"
        fill="#fff"
        textAnchor="end"
      >
        {CABIN_NAMES[pass.cabin]}
      </text>

      {[
        { end: from, x: LEFT, textAnchor: "start" as const },
        { end: to, x: RIGHT, textAnchor: "end" as const },
      ].map(({ end, x, textAnchor }) => (
        <g key={textAnchor} textAnchor={textAnchor} fill="#fff">
          <text
            x={x}
            y="134"
            fontSize="50"
            fontWeight="600"
            textAnchor={textAnchor}
            fill="#fff"
          >
            {end.code}
          </text>
          <text x={x} y="155" fontSize="13" textAnchor={textAnchor} fill="#fff">
            {end.city}
          </text>
          <text
            x={x}
            y="201"
            fontSize="18"
            fontWeight="600"
            textAnchor={textAnchor}
            fill="#fff"
          >
            {end.time}
          </text>
          <text
            x={x}
            y="219"
            fontSize="12"
            textAnchor={textAnchor}
            fill="#fff"
            fillOpacity="0.85"
          >
            {end.date}
          </text>
        </g>
      ))}

      <path
        d={`M${MIDDLE - 36} 124Q${MIDDLE} 94 ${MIDDLE + 36} 124`}
        fill="none"
        stroke="#fff"
        strokeOpacity="0.7"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray="0.1 5"
      />
      <circle cx={MIDDLE - 36} cy="124" r="2.5" fill="#fff" />
      <circle cx={MIDDLE + 36} cy="124" r="2.5" fill="#fff" />
      {/* Lucide's plane, turned to fly to the right. */}
      <path
        transform={`translate(${MIDDLE} 109) rotate(45) scale(0.92) translate(-12 -12)`}
        fill="#fff"
        d="M17.8 19.2 16 11l3.500-3.500C21 6 21.500 4 21 3c-1-.5-3 0-4.500 1.500L13 8 4.800 6.200c-.5-.1-.9.1-1.100.5l-.3.5c-.2.5-.1 1 .3 1.300L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.500 5.300c.3.4.8.5 1.300.3l.5-.2c.4-.3.6-.7.5-1.200Z"
      />
      <text
        x={MIDDLE}
        y="201"
        fontSize="12"
        fontWeight="500"
        textAnchor="middle"
        fill="#fff"
      >
        {pass.duration}
      </text>
      <text
        x={MIDDLE}
        y="219"
        fontSize="12"
        textAnchor="middle"
        fill="#fff"
        fillOpacity="0.85"
      >
        {pass.stops}
      </text>

      <text x={LEFT} y="275" fontSize="11" fill={MUTED}>
        Traveller
      </text>
      <text
        x={LEFT}
        y="299"
        fontSize={fitSize(pass.traveller, 20, 210)}
        fontWeight="600"
        fill={INK}
      >
        {pass.traveller}
      </text>
      <text x={RIGHT} y="275" fontSize="11" fill={MUTED} textAnchor="end">
        Seat
      </text>
      <text
        x={RIGHT}
        y="305"
        fontSize={pass.seat ? 30 : 15}
        fontWeight="600"
        fill="#2670de"
        textAnchor="end"
      >
        {pass.seat ?? "At check-in"}
      </text>

      <path d={`M${LEFT} 322H${RIGHT}`} stroke="#e6ebf3" />
      <Field x={LEFT} y={346} name="Boards" value={pass.boards} />
      <Field x={142} y={346} name="Terminal" value={pass.terminal} />
      <Field x={RIGHT} y={346} name="Gate" value="At airport" isLast />
      <Field x={LEFT} y={398} name="Booking" value={pass.bookingCode} />
      <Field x={142} y={398} name="Checked bags" value={pass.bags} />
      <Field x={RIGHT} y={398} name="Number" value={pass.sequence} isLast />

      <path
        d={`M${LEFT - 4} ${TEAR_Y}H${RIGHT + 4}`}
        stroke="#c9d3e2"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray="0.1 6"
      />
      <path d={codeBars(pass)} fill={INK} />
      <text x={MIDDLE} y="556" fontSize="11" fill={MUTED} textAnchor="middle">
        Sample pass. Not valid for travel.
      </text>
    </svg>
  );
}
