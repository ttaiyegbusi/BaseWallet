"use client";

import { LocateFixed, Minus, Plus, Route } from "lucide-react";
import { animate, useReducedMotion } from "motion/react";
import Image from "next/image";
import {
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { MAP_SIZE, type Point, toMap } from "@/features/flights/map";
import { AIRPORTS } from "@/features/flights/places";
import { addMinutes, formatTime } from "@/features/flights/time";
import type { AirportCode } from "@/features/flights/types";
import {
  darknessAt,
  MAX_SCALE,
  minScale,
  placeOnRoute,
  type Room,
  routePoints,
  sunPosition,
  type View,
  viewOf,
} from "../route";
import type { Phase, TrackedFlight } from "../types";

const GLIDE = [0.32, 0.72, 0, 1] as const;
/** Gathers speed before it glides, so the eye can follow it. */
const TRAVEL = [0.45, 0, 0.1, 1] as const;
/** What the map shows before a flight is there. */
const WORLD = toMap([22, 15]);
const NIGHT_SIZE = 200;
const MINUTE = 60_000;

/** The light that runs to the plane, and how far behind it each part is. */
const LIGHTS = [
  { id: "light-tail", radius: 110, strength: 0.6, behind: 48 },
  { id: "light-head", radius: 34, strength: 1, behind: 0 },
];
const LIGHT_RUN = { delay: 2.6, duration: 3, repeatDelay: 1.2 };

const clamp = (value: number, low: number, high: number): number =>
  Math.min(high, Math.max(low, value));

/** Keeps the edges of the map off the screen. */
function within({ x, y, scale }: View, room: Room): View {
  const next = clamp(scale, minScale(room), MAX_SCALE);
  const halfWidth = room.width / 2 / next;
  const halfHeight = room.height / 2 / next;
  return {
    x: clamp(x, halfWidth, MAP_SIZE - halfWidth),
    y: clamp(y, halfHeight, MAP_SIZE - halfHeight),
    scale: next,
  };
}

/**
 * The time on a clock now, from what it shows at another moment. Browsers and
 * servers can know different time zone rules, so neither is asked.
 */
const clockAt = (local: string, moment: number, now: number): string =>
  addMinutes(local, Math.floor((now - moment) / MINUTE));

/** The panel lies over the left of the map, or over its foot on a phone. */
function roomIn(box: HTMLElement): Room {
  const { clientWidth: width, clientHeight: height } = box;
  return matchMedia("(min-width: 64rem)").matches
    ? { width, height, left: 510, right: 110, top: 90, bottom: 90 }
    : { width, height, left: 64, right: 64, top: 52, bottom: 92 };
}

/** The dark half of the world, drawn small and stretched until it is soft. */
function drawNight(canvas: HTMLCanvasElement, now: number) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const picture = context.createImageData(NIGHT_SIZE, NIGHT_SIZE);
  const sun = sunPosition(now);
  for (let row = 0; row < NIGHT_SIZE; row++) {
    const angle = Math.PI * (1 - (2 * (row + 0.5)) / NIGHT_SIZE);
    const latitude = (Math.atan(Math.sinh(angle)) * 180) / Math.PI;
    for (let column = 0; column < NIGHT_SIZE; column++) {
      const longitude = ((column + 0.5) / NIGHT_SIZE) * 360 - 180;
      const dark = darknessAt([latitude, longitude], sun);
      picture.data.set(
        [24, 58, 140, dark * 150],
        (row * NIGHT_SIZE + column) * 4,
      );
    }
  }
  context.putImageData(picture, 0, 0);
}

interface CityLabelProps {
  code: AirportCode;
  /** The local time there. */
  time: string;
  isBelow: boolean;
  /** Makes room for the plane while it stands there. */
  hasPlane: boolean;
}

function CityLabel({ code, time, isBelow, hasPlane }: CityLabelProps) {
  const gap = hasPlane ? "28px" : "16px";
  return (
    <>
      <span className="absolute -top-[7px] -left-[7px] size-3.5 rounded-full border-[3px] border-white bg-brand shadow-[0_1px_6px_rgb(15_19_31/0.3)]" />
      <span
        style={isBelow ? { top: gap } : { bottom: gap }}
        className="absolute left-0 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[13px] leading-4 font-medium whitespace-nowrap shadow-pill"
      >
        {AIRPORTS[code].city}
        <span className="font-normal text-body tabular-nums">
          {formatTime(time)}
        </span>
      </span>
    </>
  );
}

const controlClass =
  "flex h-10 items-center justify-center gap-2 rounded-full bg-white/95 text-sm font-medium text-body shadow-pill transition duration-150 hover:text-ink active:scale-95";

interface FlightMapProps {
  flight: TrackedFlight | null;
  phase: Phase | null;
  /** How much of the way it has flown, from 0 to 1. */
  flown: number;
  now: number;
}

/**
 * A map that can be dragged and zoomed. It is drawn straight to the page on
 * every frame, because React would be too slow for the camera.
 */
export function FlightMap({ flight, phase, flown, now }: FlightMapProps) {
  const from = flight?.leg.from;
  const to = flight?.leg.to;
  const isStill = useReducedMotion() ?? false;
  const points = useMemo(
    () =>
      from && to
        ? routePoints(AIRPORTS[from].position, AIRPORTS[to].position)
        : null,
    [from, to],
  );

  const boxRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const nightRef = useRef<HTMLCanvasElement>(null);
  const routeRef = useRef<SVGSVGElement>(null);
  const startRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const view = useRef<View | null>(null);
  const shown = useRef(0);
  /** How far the light is on its way to the plane, from 0 to 1. */
  const light = useRef(0);
  const hasArrived = useRef(false);
  const camera = useRef<{ stop: () => void } | null>(null);
  const [focus, setFocus] = useState<"route" | "plane" | "free">("route");
  const focusNow = useRef(focus);

  const drawLight = useCallback(() => {
    const box = boxRef.current;
    const route = routeRef.current;
    if (!box || !route || !points || !view.current) return;
    const { x, y, scale } = view.current;
    const first = points[0];
    const plane = placeOnRoute(points, shown.current);
    const length = Math.hypot(plane.x - first.x, plane.y - first.y) * scale;
    for (const { id, behind } of LIGHTS) {
      const gradient = route.querySelector(`#${id}`);
      const back = length > 0 ? behind / length : 0;
      const at = placeOnRoute(
        points,
        shown.current * Math.max(0, light.current - back),
      );
      gradient?.setAttribute(
        "cx",
        String(box.clientWidth / 2 + (at.x - x) * scale),
      );
      gradient?.setAttribute(
        "cy",
        String(box.clientHeight / 2 + (at.y - y) * scale),
      );
    }
    // Comes up as it leaves the airport, and melts into the plane.
    route.style.setProperty(
      "--light",
      String(Math.sin(Math.PI * light.current) ** 0.6),
    );
  }, [points]);

  const draw = useCallback(() => {
    const box = boxRef.current;
    const world = worldRef.current;
    if (!box || !world || !view.current) return;
    const { x, y, scale } = view.current;
    const left = box.clientWidth / 2 - x * scale;
    const top = box.clientHeight / 2 - y * scale;
    world.style.transform = `translate(${left}px, ${top}px) scale(${scale})`;
    if (!points || !routeRef.current) return;

    const onScreen = (point: Point) => ({
      x: left + point.x * scale,
      y: top + point.y * scale,
    });
    const pathOf = (places: Point[]) =>
      `M${places
        .map(onScreen)
        .map((place) => `${place.x.toFixed(1)} ${place.y.toFixed(1)}`)
        .join("L")}`;
    const plane = placeOnRoute(points, shown.current);
    const ahead = pathOf([plane, ...points.slice(plane.index + 1)]);
    const behind = pathOf([...points.slice(0, plane.index + 1), plane]);
    for (const path of routeRef.current.querySelectorAll("path")) {
      path.setAttribute("d", path.dataset.part === "ahead" ? ahead : behind);
    }
    const start = onScreen(points[0]);
    const end = onScreen(points[points.length - 1]);
    const at = onScreen(plane);
    const gradient = routeRef.current.querySelector("linearGradient");
    gradient?.setAttribute("x1", String(start.x));
    gradient?.setAttribute("y1", String(start.y));
    gradient?.setAttribute("x2", String(at.x));
    gradient?.setAttribute("y2", String(at.y));
    for (const [element, place] of [
      [startRef.current, start],
      [endRef.current, end],
      [planeRef.current, at],
    ] as const) {
      if (element) {
        element.style.transform = `translate(${place.x}px, ${place.y}px)`;
      }
    }
    planeRef.current?.style.setProperty("--turn", `${plane.turn}deg`);
    drawLight();
  }, [points, drawLight]);

  const stopCamera = useCallback(() => {
    camera.current?.stop();
    // Drawn sharp again at its new size.
    if (worldRef.current) worldRef.current.style.willChange = "";
  }, []);

  const viewFor = useCallback(
    (room: Room, wanted: "route" | "plane"): View => {
      if (!points) return within({ ...WORLD, scale: 0 }, room);
      if (wanted === "route") return within(viewOf(points, room), room);
      const plane = placeOnRoute(points, shown.current);
      return within(viewOf([plane], room, 2.6), room);
    },
    [points],
  );

  /** Zooms on the way, so that the far end is never out of sight for long. */
  const glideTo = useCallback(
    (target: View, seconds: number, ease: typeof GLIDE | typeof TRAVEL) => {
      const start = view.current;
      const world = worldRef.current;
      stopCamera();
      if (!start || !world || isStill) {
        view.current = target;
        draw();
        return;
      }
      // Moved as a picture on the way, as drawing it again each time is slow.
      world.style.willChange = "transform";
      const isZoom = Math.abs(target.scale / start.scale - 1) > 0.01;
      camera.current = animate(0, 1, {
        duration: seconds,
        ease: [...ease],
        onUpdate: (share) => {
          const scale = start.scale * (target.scale / start.scale) ** share;
          // Keeps one place still on the screen while the rest grows around it.
          const moved = isZoom
            ? (1 / scale - 1 / start.scale) /
              (1 / target.scale - 1 / start.scale)
            : share;
          view.current = {
            x: start.x + (target.x - start.x) * moved,
            y: start.y + (target.y - start.y) * moved,
            scale,
          };
          draw();
        },
        onComplete: () => {
          world.style.willChange = "";
        },
      });
    },
    [draw, isStill, stopCamera],
  );

  const show = useCallback((next: "route" | "plane" | "free") => {
    focusNow.current = next;
    setFocus(next);
  }, []);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      const room = roomIn(box);
      // The first time, it starts from the whole world and flies in.
      if (!view.current) {
        view.current = within({ ...WORLD, scale: 0 }, room);
        draw();
        if (points) glideTo(viewFor(room, "route"), 2, TRAVEL);
        return;
      }
      stopCamera();
      view.current =
        focusNow.current === "free"
          ? within(view.current, room)
          : viewFor(room, focusNow.current);
      draw();
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [draw, glideTo, points, stopCamera, viewFor]);

  // The plane flies to its place once, and then moves along with the time.
  const latest = useRef(flown);
  useEffect(() => {
    latest.current = flown;
    if (!hasArrived.current) return;
    shown.current = flown;
    draw();
  }, [flown, draw]);
  useEffect(() => {
    if (!points) return;
    const flight = animate(0, 1, {
      delay: isStill ? 0 : 0.7,
      duration: isStill ? 0 : 2,
      ease: [...TRAVEL],
      onUpdate: (share) => {
        shown.current = latest.current * share;
        draw();
      },
      onComplete: () => {
        hasArrived.current = true;
      },
    });
    return () => flight.stop();
  }, [points, draw, isStill]);

  const isFlying = phase === "flying";
  useEffect(() => {
    if (!isFlying || isStill) return;
    const run = animate(0, 1, {
      ...LIGHT_RUN,
      ease: [0.5, 0, 0.5, 1],
      repeat: Infinity,
      onUpdate: (share) => {
        light.current = share;
        drawLight();
      },
    });
    return () => run.stop();
  }, [isFlying, isStill, drawLight]);

  const minute = Math.floor(now / MINUTE);
  useEffect(() => {
    if (nightRef.current) drawNight(nightRef.current, minute * MINUTE);
  }, [minute]);

  /** Zooms in or out around a place on the screen, or around the middle. */
  const zoomBy = useCallback(
    (times: number, isSmooth: boolean, at?: Point) => {
      const box = boxRef.current;
      if (!box || !view.current) return;
      const room = roomIn(box);
      const { x, y, scale } = view.current;
      const next = clamp(scale * times, minScale(room), MAX_SCALE);
      const offX = at ? at.x - room.width / 2 : (room.left - room.right) / 2;
      const offY = at ? at.y - room.height / 2 : (room.top - room.bottom) / 2;
      const target = within(
        {
          x: x + offX / scale - offX / next,
          y: y + offY / scale - offY / next,
          scale: next,
        },
        room,
      );
      show("free");
      if (isSmooth) {
        glideTo(target, 0.45, GLIDE);
      } else {
        stopCamera();
        view.current = target;
        draw();
      }
    },
    [draw, glideTo, show, stopCamera],
  );

  // React listens for the wheel in a way that can't stop the page zooming.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    function handleWheel(event: WheelEvent) {
      event.preventDefault();
      const { left, top } = box!.getBoundingClientRect();
      const speed = event.ctrlKey ? 0.01 : 0.0022;
      zoomBy(Math.exp(-clamp(event.deltaY, -120, 120) * speed), false, {
        x: event.clientX - left,
        y: event.clientY - top,
      });
    }
    box.addEventListener("wheel", handleWheel, { passive: false });
    return () => box.removeEventListener("wheel", handleWheel);
  }, [zoomBy]);

  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const speed = useRef({ x: 0, y: 0, time: 0 });

  function startDrag(event: PointerEvent) {
    if (drag.current || (event.target as Element).closest("button")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    stopCamera();
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    speed.current = { x: 0, y: 0, time: event.timeStamp };
  }
  function moveDrag(event: PointerEvent) {
    const from = drag.current;
    if (from?.id !== event.pointerId || !boxRef.current || !view.current) {
      return;
    }
    const [x, y] = [event.clientX - from.x, event.clientY - from.y];
    if (x === 0 && y === 0) return;
    const time = Math.max(1, event.timeStamp - speed.current.time);
    speed.current = { x: x / time, y: y / time, time: event.timeStamp };
    drag.current = { ...from, x: event.clientX, y: event.clientY };
    const { scale } = view.current;
    view.current = within(
      { x: view.current.x - x / scale, y: view.current.y - y / scale, scale },
      roomIn(boxRef.current),
    );
    if (focusNow.current !== "free") show("free");
    draw();
  }
  /** Carries on for a moment in the direction it was thrown. */
  function endDrag(event: PointerEvent) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    const { x, y, time } = speed.current;
    const isThrown = event.timeStamp - time < 60 && Math.hypot(x, y) > 0.15;
    if (!isThrown || !boxRef.current || !view.current) return;
    const { scale } = view.current;
    const reach = 260 / scale;
    glideTo(
      within(
        {
          x: view.current.x - x * reach,
          y: view.current.y - y * reach,
          scale,
        },
        roomIn(boxRef.current),
      ),
      0.9,
      GLIDE,
    );
  }

  function goTo(next: "route" | "plane") {
    if (!boxRef.current) return;
    show(next);
    glideTo(viewFor(roomIn(boxRef.current), next), 1.1, TRAVEL);
  }

  const startsBelow = points
    ? points[0].y > points[points.length - 1].y
    : false;

  return (
    <div
      ref={boxRef}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className="absolute inset-0 cursor-grab touch-none overflow-hidden bg-[#d3e7fc] select-none active:cursor-grabbing"
    >
      <div
        ref={worldRef}
        aria-hidden="true"
        style={{ width: MAP_SIZE, height: MAP_SIZE }}
        className="absolute top-0 left-0 origin-top-left"
      >
        <Image
          src="/illustrations/world-map.svg"
          alt=""
          loading="eager"
          draggable={false}
          width={MAP_SIZE}
          height={MAP_SIZE}
          className="size-full max-w-none"
        />
        <canvas
          ref={nightRef}
          width={NIGHT_SIZE}
          height={NIGHT_SIZE}
          className="absolute inset-0 size-full"
        />
      </div>

      {flight && points && (
        <div
          role="img"
          aria-label={`Map of the flight from ${AIRPORTS[flight.leg.from].city} to ${AIRPORTS[flight.leg.to].city}, ${Math.round(flown * 100)}% of the way`}
        >
          <svg
            ref={routeRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full fill-none"
          >
            <defs>
              <linearGradient id="flown" gradientUnits="userSpaceOnUse">
                <stop stopColor="#8fc0ff" />
                <stop offset="1" stopColor="#3d88f6" />
              </linearGradient>
              {/* Soft on every side, so the light has no edges. */}
              {LIGHTS.map(({ id, radius, strength }) => (
                <radialGradient
                  key={id}
                  id={id}
                  gradientUnits="userSpaceOnUse"
                  r={radius}
                >
                  <stop stopColor="#fff" stopOpacity={strength} />
                  <stop
                    offset="0.5"
                    stopColor="#fff"
                    stopOpacity={strength * 0.45}
                  />
                  <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </radialGradient>
              ))}
            </defs>
            {/* The white edge keeps the dots clear on the dark side too. */}
            <path
              data-part="ahead"
              strokeWidth="6"
              strokeLinecap="round"
              className="stroke-white [stroke-dasharray:0.1_10]"
            />
            <path
              data-part="ahead"
              strokeWidth="3.5"
              strokeLinecap="round"
              className={`[stroke-dasharray:0.1_10] ${phase === "cancelled" ? "stroke-muted" : "stroke-brand"}`}
            />
            {flown > 0 && (
              <>
                <path
                  stroke="url(#flown)"
                  strokeWidth="14"
                  strokeLinecap="round"
                  className="opacity-45 blur-[7px]"
                />
                <path
                  stroke="url(#flown)"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              </>
            )}
            {isFlying && (
              <g className="opacity-(--light) motion-reduce:hidden">
                <path stroke="url(#light-tail)" strokeWidth="5" />
                <path
                  stroke="url(#light-head)"
                  strokeWidth="9"
                  className="blur-[3px]"
                />
                <path stroke="url(#light-head)" strokeWidth="4" />
              </g>
            )}
          </svg>
          <div ref={startRef} className="pointer-events-none absolute size-0">
            <CityLabel
              code={flight.leg.from}
              time={clockAt(flight.leg.departs, flight.departsAt, now)}
              isBelow={startsBelow}
              hasPlane={flown === 0 && phase !== "cancelled"}
            />
          </div>
          <div ref={endRef} className="pointer-events-none absolute size-0">
            <CityLabel
              code={flight.leg.to}
              time={clockAt(flight.leg.arrives, flight.arrivesAt, now)}
              isBelow={!startsBelow}
              hasPlane={flown === 1}
            />
          </div>
          {phase !== "cancelled" && (
            <div ref={planeRef} className="pointer-events-none absolute size-0">
              {isFlying && <span className="tracker-halo" />}
              <svg
                viewBox="0 0 24 24"
                className="absolute -top-[22px] -left-[22px] size-11 rotate-(--turn) fill-brand stroke-white stroke-[1.4] drop-shadow-[0_4px_8px_rgb(15_35_80/0.35)] [paint-order:stroke]"
              >
                <path
                  d="M21 16v-2l-8-5V3.500C13 2.670 12.330 2 11.500 2S10 2.670 10 3.500V9l-8 5v2l8-2.500V19l-2 1.500V22l3.500-1 3.500 1v-1.500L13 19v-5.500Z"
                  transform="translate(.5)"
                />
              </svg>
            </div>
          )}
        </div>
      )}

      {flight && (
        <div className="absolute right-4 bottom-12 flex items-center gap-2 max-lg:top-4 max-lg:right-5 max-lg:bottom-auto lg:bottom-4">
          {focus === "route" && isFlying ? (
            <button
              type="button"
              onClick={() => goTo("plane")}
              className={`${controlClass} px-4 max-lg:px-3`}
            >
              <LocateFixed aria-hidden="true" className="size-4" />
              <span className="max-lg:sr-only">Go to the plane</span>
            </button>
          ) : (
            focus !== "route" && (
              <button
                type="button"
                onClick={() => goTo("route")}
                className={`${controlClass} px-4 max-lg:px-3`}
              >
                <Route aria-hidden="true" className="size-4" />
                <span className="max-lg:sr-only">Whole route</span>
              </button>
            )
          )}
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => zoomBy(1 / 1.6, true)}
            className={`${controlClass} w-10 max-lg:hidden`}
          >
            <Minus aria-hidden="true" className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => zoomBy(1.6, true)}
            className={`${controlClass} w-10 max-lg:hidden`}
          >
            <Plus aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
