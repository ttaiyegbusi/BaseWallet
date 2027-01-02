import { Plane } from "lucide-react";
import { motion, type MotionValue, useTransform } from "motion/react";
import { type Ref, useId } from "react";
import { LogoMark } from "@/components/logo";
import type { Passport } from "../passport";
import "./passport.css";

/** The size of one page. Everything in the passport is placed by these units. */
export const PAGE_WIDTH = 320;
export const PAGE_HEIGHT = 450;

/** How far the cover hangs behind the page on its way over, in degrees. */
const COVER_LAG = 16;

interface PassportBookProps {
  passport: Passport;
  /** The whole book, to move it. Its middle is the spine. */
  ref: Ref<HTMLDivElement>;
  /** From 0, open, to 1, closed with the cover on top. */
  closed: MotionValue<number>;
  /** From 0 to 1, how far the stamp is pressed on the page. */
  stamped: MotionValue<number>;
  /** From -1 to 1, where the light is on the cover. */
  glint: MotionValue<number>;
}

/** An open passport. Its left side turns over the right, like a real one. */
export function PassportBook({
  passport,
  ref,
  closed,
  stamped,
  glint,
}: PassportBookProps) {
  const pageTurn = useTransform(() => closed.get() * 180);
  const coverTurn = useTransform(
    () => closed.get() * 180 - COVER_LAG * Math.sin(closed.get() * Math.PI),
  );
  // The pages lose the light as they turn away, and the cover gains it.
  const pageShade = useTransform(() => Math.min(1, closed.get() * 1.6) * 0.5);
  const cast = useTransform(() => Math.sin(closed.get() * Math.PI) * 0.55);
  const coverShade = useTransform(
    () => (1 - Math.max(0, closed.get() * 2 - 1)) * 0.6,
  );
  const shadowWidth = useTransform(() => 1 - closed.get() * 0.5);
  const glintX = useTransform(() => `${glint.get() * 100}%`);
  const stampScale = useTransform(() => 1.5 - stamped.get() * 0.5);
  const stampInk = useTransform(() => Math.min(1, stamped.get() * 1.4) * 0.82);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        width: PAGE_WIDTH * 2,
        height: PAGE_HEIGHT,
        marginLeft: -PAGE_WIDTH,
        marginTop: -PAGE_HEIGHT / 2,
      }}
      className="absolute top-1/2 left-1/2 text-[#16264d] opacity-0 will-change-transform transform-3d"
    >
      <motion.div
        style={{ scaleX: shadowWidth }}
        className="absolute inset-x-5 top-10 -bottom-9 origin-right rounded-[50px] bg-[#030d24]/60 blur-2xl"
      />

      {/* The back cover with the page that gets the stamp. */}
      <div className="passport-cover absolute inset-y-0 right-0 w-1/2 rounded-r-[18px]" />
      <div className="passport-page absolute top-1.5 right-1.5 bottom-1.5 left-1/2 overflow-hidden rounded-r-[13px]">
        <PageLines />
        <StampPage stamp={passport.stamp} scale={stampScale} ink={stampInk} />
        <div className="absolute inset-y-0 left-0 w-16 bg-linear-to-r from-[#0b1d47]/30 to-transparent" />
        <motion.div
          style={{ opacity: cast }}
          className="absolute inset-0 bg-linear-to-r from-[#07183d] to-[#07183d]/30"
        />
      </div>

      {/* The front cover. Its inside is under the page while it is open. */}
      <motion.div
        style={{ rotateY: coverTurn }}
        className="absolute inset-y-0 left-0 w-1/2 origin-right transform-3d"
      >
        <div className="passport-cover absolute inset-0 rounded-l-[18px] backface-hidden" />
        <div
          style={{ transform: "rotateY(180deg) translateZ(3px)" }}
          className="passport-cover absolute inset-0 overflow-hidden rounded-r-[18px] backface-hidden"
        >
          <FrontCover />
          <motion.div style={{ x: glintX }} className="passport-glint" />
          <motion.div
            style={{ opacity: coverShade }}
            className="absolute inset-0 bg-[#020a1f]"
          />
        </div>
      </motion.div>

      <motion.div
        style={{ rotateY: pageTurn }}
        className="absolute inset-y-0 left-0 w-1/2 origin-right transform-3d"
      >
        <div
          style={{ transform: "translateZ(1px)" }}
          className="passport-page absolute top-1.5 right-0 bottom-1.5 left-1.5 overflow-hidden rounded-l-[13px] backface-hidden"
        >
          <PageLines />
          <DetailsPage passport={passport} />
          <div className="absolute inset-y-0 right-0 w-16 bg-linear-to-l from-[#0b1d47]/30 to-transparent" />
          <motion.div
            style={{ opacity: pageShade }}
            className="absolute inset-0 bg-[#07183d]"
          />
        </div>
        <div
          style={{ transform: "rotateY(180deg) translateZ(1px)" }}
          className="passport-page absolute top-1.5 right-0 bottom-1.5 left-1.5 overflow-hidden rounded-r-[13px] backface-hidden"
        >
          <PageLines />
        </div>
      </motion.div>
    </div>
  );
}

/** Fine coloured waves, like the print on official paper. */
const WAVES = Array.from({ length: 34 }, (_, line) => {
  const points: string[] = [];
  for (let x = 0; x <= PAGE_WIDTH; x += 8) {
    const y =
      line * 14 -
      6 +
      15 * Math.sin(x / 58 + line * 0.24) +
      5 * Math.sin(x / 23 - line * 0.3);
    points.push(`${x} ${y.toFixed(1)}`);
  }
  return `M${points.join("L")}`;
}).join("");

function PageLines() {
  const id = useId();
  return (
    <>
      <svg
        viewBox={`0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}`}
        className="absolute inset-0 size-full"
      >
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6fa8f2" />
          <stop offset="0.5" stopColor="#b79be0" />
          <stop offset="1" stopColor="#6fc0d8" />
        </linearGradient>
        <path
          d={WAVES}
          fill="none"
          stroke={`url(#${id})`}
          strokeOpacity="0.34"
          strokeWidth="0.8"
        />
      </svg>
      <LogoMark className="absolute top-1/2 left-1/2 h-52 -translate-x-1/2 -translate-y-1/2 text-[#3d88f6]/8" />
    </>
  );
}

function DetailsPage({ passport }: { passport: Passport }) {
  const { surname, givenNames, number, details, codeLines } = passport;
  const fields = [
    { name: "Surname", value: surname },
    { name: surname ? "Given names" : "Name", value: givenNames },
    ...details,
  ].filter(({ value }) => value !== "");
  return (
    <div className="absolute inset-0 flex flex-col px-5 pt-5 pb-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[17px] leading-5 font-semibold tracking-tight">
            Passport
          </p>
          <p className="text-[10px] text-[#16264d]/65">Basewallet traveller</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-[#16264d]/65">Passport no.</p>
          <p className="text-[15px] leading-5 font-semibold tabular-nums">
            {number}
          </p>
        </div>
      </div>
      <div className="mt-5 flex gap-4">
        <Portrait />
        <dl className="min-w-0 flex-1 space-y-2">
          {fields.map(({ name, value }) => (
            <div key={name}>
              <dt className="text-[10px] leading-3 text-[#16264d]/65">
                {name}
              </dt>
              <dd className="truncate text-[15px] leading-5 font-semibold">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-auto text-[9px] text-[#16264d]/60">
        Sample. Not a travel document.
      </p>
      <div className="mt-1.5 -mr-5 -mb-4 -ml-5 bg-white/60 px-5 py-4 font-mono text-[12.5px] leading-[18px] whitespace-pre">
        {codeLines.map((line, index) => (
          <p key={index}>{line}</p>
        ))}
      </div>
    </div>
  );
}

/** Only an outline of a person, as the site has no photos. */
function Portrait() {
  const id = useId();
  return (
    <svg viewBox="0 0 112 146" className="h-[146px] w-28 shrink-0">
      <defs>
        <clipPath id={`${id}frame`}>
          <rect width="112" height="146" rx="10" />
        </clipPath>
        <linearGradient id={`${id}wall`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#dbe9fc" />
          <stop offset="1" stopColor="#a9c9f5" />
        </linearGradient>
        <linearGradient
          id={`${id}person`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="30"
          x2="0"
          y2="146"
        >
          <stop offset="0" stopColor="#5c93e6" />
          <stop offset="1" stopColor="#1f4fa8" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id}frame)`}>
        <rect width="112" height="146" fill={`url(#${id}wall)`} />
        <g fill={`url(#${id}person)`}>
          <path d="M2 150c0-27 12-36 33-41 8-2 10-5 10-11V84h22v14c0 6 2 9 10 11 21 5 33 14 33 41Z" />
          <ellipse cx="56" cy="62" rx="24" ry="30" />
        </g>
      </g>
      <rect
        x="0.5"
        y="0.5"
        width="111"
        height="145"
        rx="9.5"
        fill="none"
        stroke="#16264d"
        strokeOpacity="0.16"
      />
    </svg>
  );
}

interface StampPageProps {
  stamp: Passport["stamp"];
  scale: MotionValue<number>;
  ink: MotionValue<number>;
}

function StampPage({ stamp, scale, ink }: StampPageProps) {
  return (
    <div className="absolute inset-0 p-5">
      <p className="text-right text-[10px] text-[#16264d]/65">Visas</p>
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          style={{ scale, opacity: ink, rotate: -9 }}
          className="w-[232px] rounded-[20px] border-[3px] border-[#1f52c4] p-1 text-center text-[#1f52c4]"
        >
          <div className="rounded-[14px] border border-[#1f52c4] px-3 py-4">
            <p className="text-[11px] font-semibold">Departure</p>
            <p className="mt-2 text-[21px] leading-6 font-bold tracking-tight text-balance">
              {stamp.from} to {stamp.to}
            </p>
            <div className="my-2.5 flex items-center gap-2">
              <span className="h-px flex-1 bg-current" />
              <Plane className="size-5 rotate-45 fill-current" />
              <span className="h-px flex-1 bg-current" />
            </div>
            <p className="text-[17px] leading-5 font-semibold tabular-nums">
              {stamp.date}
            </p>
            <p className="mt-1 text-[11px] font-medium">{stamp.flight}</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function FrontCover() {
  const id = useId();
  return (
    <svg
      viewBox={`0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}`}
      className="absolute inset-0 size-full"
    >
      <linearGradient
        id={id}
        gradientUnits="userSpaceOnUse"
        x1="60"
        y1="60"
        x2="270"
        y2="400"
      >
        <stop offset="0" stopColor="#f8e7b4" />
        <stop offset="0.35" stopColor="#d3a84f" />
        <stop offset="0.55" stopColor="#fbeec4" />
        <stop offset="1" stopColor="#b98a35" />
      </linearGradient>
      <g fill={`url(#${id})`} textAnchor="middle">
        <text x="160" y="78" fontSize="21" fontWeight="600">
          Basewallet
        </text>
        {/* The sun behind the emblem. */}
        {Array.from({ length: 48 }, (_, ray) => (
          <rect
            key={ray}
            x="159.4"
            y={ray % 2 ? 128 : 121}
            width="1.2"
            height={ray % 2 ? 9 : 16}
            transform={`rotate(${ray * 7.5} 160 214)`}
          />
        ))}
        <circle
          cx="160"
          cy="214"
          r="70"
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="1.6"
        />
        <g transform="translate(127.600 168.100) scale(2.700)">
          <path d="M1 0h13c6 0 9 4 8.700 9-.2 2.500-1 4.500-2.700 6C14 12 7 10.300 0 10.300V1a1 1 0 0 1 1-1Z" />
          <path d="M0 15.500c10 .3 18 4.500 24 12L21 31C15 24 8 20.500 0 20.500Z" />
          <path d="M0 26c7 0 12 2.500 16 7-2 1.300-5 1.300-7 .5-3-2-6-3-9-3Z" />
        </g>
        <text x="160" y="366" fontSize="25" fontWeight="600">
          Passport
        </text>
      </g>
    </svg>
  );
}
