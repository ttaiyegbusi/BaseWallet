"use client";

import { Globe, LocateFixed, Minus, Plus, Route } from "lucide-react";
import type { ImageSource, Map as WorldMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { animate } from "motion/react";
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from "react";
import { AIRPORTS } from "@/features/flights/places";
import { addMinutes, formatTime } from "@/features/flights/time";
import { RouteMap } from "@/features/trips/components/route-map";
import {
  degreesBetween,
  FIRST_CITY_SECONDS,
  globeShape,
  type LngLat,
  OPENING_SECONDS,
  type Opening,
  openingAt,
  placeOnRoute,
  planOpening,
  type Room,
  routeLine,
} from "../route";
import type { Progress, TrackedFlight } from "../types";
import { loadWorld } from "../world";
import { nightPicture, worldStyle } from "../world-style";
import { MapCard, type Spot } from "./map-card";

const MINUTE = 60_000;
const TRAVEL = [0.45, 0, 0.1, 1] as const;
const CARD_WIDTH = 264;

/** The light that runs to the plane, and how far behind it each part is. */
const LIGHTS = [
  { id: "light-tail", radius: 120, strength: 0.6, behind: 50 },
  { id: "light-head", radius: 36, strength: 1, behind: 0 },
];
const LIGHT_RUN = { delay: 0.6, duration: 3, repeatDelay: 1.4 };

const wantsStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** How much of the map the panel covers on a phone. flight-tracker.tsx has it too. */
const PHONE_PANEL = 0.46;

/** The space for the route, clear of the panel, the buttons and the labels. */
function roomIn(box: HTMLElement): Room {
  const { clientWidth: width, clientHeight: height } = box;
  return matchMedia("(min-width: 64rem)").matches
    ? { width, height, left: 510, right: 120, top: 100, bottom: 136 }
    : {
        width,
        height,
        left: 64,
        right: 64,
        top: 72,
        bottom: height * PHONE_PANEL + 120,
      };
}

const paddingOf = ({ left, right, top, bottom }: Room, share = 1) => ({
  left: left * share,
  right: right * share,
  top: top * share,
  bottom: bottom * share,
});

/**
 * The time on a clock now, from what it shows at another moment. Browsers and
 * servers can know different time zone rules, so neither is asked.
 */
const clockAt = (local: string, moment: number, now: number): string =>
  addMinutes(local, Math.floor((now - moment) / MINUTE));

const controlClass =
  "flex h-10 min-w-10 items-center justify-center gap-2 rounded-full bg-white/90 text-sm font-medium text-body shadow-pill backdrop-blur-xl transition duration-150 hover:text-ink active:scale-95";

/** Everything that is drawn by hand on every frame. */
interface Scene {
  map: WorldMap;
  opening: Opening;
  /** Where the plane is drawn, from 0 to 1. */
  shown: number;
  /** How far the line ahead of the plane reaches, from 0 to 1. */
  reach: number;
  /** How far the light is on its way to the plane, from 0 to 1. */
  light: number;
}

interface FlightMapProps {
  flight: TrackedFlight;
  progress: Progress;
  now: number;
  /** The opening is over, and the panel can come in. */
  onOpened: () => void;
}

/**
 * A globe that spins to the flight, opens out into a flat map and flies the
 * route. MapLibre draws the world. The flight is drawn over it here.
 */
export function FlightMap({ flight, progress, now, onOpened }: FlightMapProps) {
  const { leg } = flight;
  const { phase, flown } = progress;
  const isFlying = phase === "flying";
  const isCancelled = phase === "cancelled";
  const line = useMemo(
    () => routeLine(AIRPORTS[leg.from].position, AIRPORTS[leg.to].position),
    [leg.from, leg.to],
  );

  const boxRef = useRef<HTMLDivElement>(null);
  const holderRef = useRef<HTMLDivElement>(null);
  const shineRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef<SVGSVGElement>(null);
  const fromRef = useRef<HTMLDivElement>(null);
  const toRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const nowRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const finish = useRef<(() => void) | null>(null);

  const [stage, setStage] = useState<"loading" | "opening" | "open" | "failed">(
    "loading",
  );
  /** The plane rests at the destination, until the user asks where it is. */
  const [isAtNow, setIsAtNow] = useState(false);
  const [hasMoved, setHasMoved] = useState(false);
  const [spot, setSpot] = useState<Spot | null>(null);

  // The drawing can't wait for React, so it reads these when it needs them.
  const latest = useRef({ flown, spot });
  useEffect(() => {
    latest.current = { flown, spot };
  }, [flown, spot]);

  const draw = useCallback(() => {
    const box = boxRef.current;
    const route = routeRef.current;
    if (!scene.current || !box || !route) return;
    const { map, opening, shown, reach, light } = scene.current;
    const center: LngLat = [map.getCenter().lng, map.getCenter().lat];
    const zoom = map.getZoom();
    const globe = globeShape({ center, zoom }, box.clientHeight);
    const isGlobe = !opening.flattens || zoom < opening.flattens[1];
    const roundness = !opening.flattens
      ? 1
      : Math.min(
          1,
          Math.max(
            0,
            (opening.flattens[1] - zoom) /
              (opening.flattens[1] - opening.flattens[0]),
          ),
        );

    const shine = shineRef.current;
    if (shine) {
      const middle = map.project(center);
      shine.style.transform = `translate(${middle.x - globe.radius}px, ${middle.y - globe.radius}px)`;
      shine.style.width = `${globe.radius * 2}px`;
      shine.style.height = `${globe.radius * 2}px`;
      shine.style.opacity = String(roundness ** 2);
    }

    const isHidden = (place: LngLat) =>
      isGlobe && degreesBetween(place, center) > globe.horizon - 1;
    /** Leaves out what is on the far side of the globe. */
    const pathOf = (places: LngLat[]) => {
      let path = "";
      let isDrawing = false;
      for (const place of places) {
        if (isHidden(place)) {
          isDrawing = false;
          continue;
        }
        const { x, y } = map.project(place);
        path += `${isDrawing ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
        isDrawing = true;
      }
      return path;
    };

    const plane = placeOnRoute(line, shown);
    const end = placeOnRoute(line, reach);
    const behind =
      shown > 0 ? pathOf([...line.slice(0, plane.index + 1), plane.at]) : "";
    const ahead =
      reach > shown
        ? pathOf([
            plane.at,
            ...line.slice(plane.index + 1, end.index + 1),
            end.at,
          ])
        : "";
    for (const path of route.querySelectorAll("path")) {
      path.setAttribute("d", path.dataset.part === "ahead" ? ahead : behind);
    }

    const put = (element: HTMLElement | null, place: LngLat) => {
      const at = map.project(place);
      if (element) {
        element.style.transform = `translate(${at.x}px, ${at.y}px)`;
        element.style.visibility = isHidden(place) ? "hidden" : "";
      }
      return at;
    };
    const start = put(fromRef.current, line[0]);
    put(toRef.current, line[line.length - 1]);
    put(nowRef.current, placeOnRoute(line, latest.current.flown).at);
    const at = put(planeRef.current, plane.at);
    const before = map.project(line[plane.index]);
    const after = map.project(line[plane.index + 1]);
    planeRef.current?.style.setProperty(
      "--turn",
      `${(Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI + 90}deg`,
    );

    const gradient = route.querySelector("linearGradient");
    gradient?.setAttribute("x1", String(start.x));
    gradient?.setAttribute("y1", String(start.y));
    gradient?.setAttribute("x2", String(at.x));
    gradient?.setAttribute("y2", String(at.y));
    const length = Math.hypot(at.x - start.x, at.y - start.y);
    for (const { id, behind } of LIGHTS) {
      const back = length > 0 ? behind / length : 0;
      const place = map.project(
        placeOnRoute(line, shown * Math.max(0, light - back)).at,
      );
      const glow = route.querySelector(`#${id}`);
      glow?.setAttribute("cx", String(place.x));
      glow?.setAttribute("cy", String(place.y));
    }
    // Comes up as it leaves the airport, and melts into the plane.
    route.style.setProperty(
      "--light",
      String(Math.sin(Math.PI * light) ** 0.6),
    );

    const card = cardRef.current;
    const { spot } = latest.current;
    if (card && spot) {
      const place =
        spot === "plane" ? plane.at : line.at(spot === "to" ? -1 : 0)!;
      const point = map.project(place);
      const room = roomIn(box);
      const low = room.left > 400 ? 448 : 12;
      const x = Math.min(
        box.clientWidth - CARD_WIDTH - 12,
        Math.max(low, point.x - CARD_WIDTH / 2),
      );
      // Above its place, or below it when there is no room.
      const isAbove = point.y - card.offsetHeight - 60 > 0;
      const y = isAbove ? point.y - card.offsetHeight - 24 : point.y + 24;
      card.style.transform = `translate(${x}px, ${y}px)`;
      card.style.visibility = isHidden(place) ? "hidden" : "";
      card.style.setProperty("--from", isAbove ? "bottom" : "top");
    }
  }, [line]);

  // The card needs its place before it is seen.
  useEffect(draw, [draw, spot, flown, stage]);

  const handleOpened = useEffectEvent(onOpened);
  const readNow = useEffectEvent(() => now);
  const isGrounded = useEffectEvent(() => isCancelled);

  useEffect(() => {
    const box = boxRef.current;
    const holder = holderRef.current;
    if (!box || !holder) return;
    let isGone = false;
    let map: WorldMap | undefined;
    let frame = 0;
    const observer = new ResizeObserver(() => {
      const current = scene.current;
      if (!current) return;
      current.map.resize();
      current.opening = planOpening(line, roomIn(box));
    });

    function fail(error: unknown) {
      if (isGone) return;
      console.error(error);
      setStage("failed");
      handleOpened();
    }

    function open(opened: WorldMap) {
      const opening = planOpening(line, roomIn(box!));
      const current: Scene = {
        map: opened,
        opening,
        shown: 0,
        reach: 0,
        light: 0,
      };
      scene.current = current;
      observer.observe(box!);
      const started = performance.now();
      const canFly = !isGrounded();

      function step() {
        const seconds = wantsStill()
          ? OPENING_SECONDS
          : (performance.now() - started) / 1000;
        show(Math.min(OPENING_SECONDS, seconds));
      }
      function show(seconds: number) {
        const room = roomIn(box!);
        const at = openingAt(seconds, current.opening);
        current.shown = canFly ? at.flown : 0;
        current.reach = at.flown;
        opened.jumpTo({
          center: at.center,
          zoom: at.zoom,
          padding: paddingOf(room, at.expanded),
        });
        // Now, and not a frame later, so the flight stays on the world.
        opened.redraw();
        box!.toggleAttribute("data-first", seconds >= FIRST_CITY_SECONDS);
        box!.toggleAttribute("data-last", at.flown > 0.97);
        if (seconds < OPENING_SECONDS) {
          frame = requestAnimationFrame(step);
          return;
        }
        finish.current = null;
        setStage("open");
        handleOpened();
      }
      finish.current = () => {
        cancelAnimationFrame(frame);
        show(OPENING_SECONDS);
      };
      setStage("opening");
      step();
    }

    loadWorld()
      .then(({ maplibre, land, borders }) => {
        if (isGone) return;
        const opening = planOpening(line, roomIn(box));
        const start = openingAt(0, opening);
        map = new maplibre.Map({
          container: holder,
          style: worldStyle({
            land,
            borders,
            now: readNow(),
            flattens: opening.flattens,
            without: [leg.from, leg.to],
          }),
          center: start.center,
          zoom: start.zoom,
          minZoom: opening.globe.zoom - 1,
          maxZoom: 6,
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
          canvasContextAttributes: { antialias: true },
        });
        map.touchZoomRotate.disableRotation();
        map.keyboard.disableRotation();
        map.on("render", draw);
        for (const event of ["dragstart", "wheel"] as const) {
          map.on(event, () => setHasMoved(true));
        }
        map.on("click", () => setSpot(null));
        map.once("load", () => map && open(map));
      })
      .catch(fail);

    return () => {
      isGone = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      finish.current = null;
      scene.current = null;
      map?.remove();
      // Next keeps the page when the user leaves, and it opens again after that.
      box.removeAttribute("data-first");
      box.removeAttribute("data-last");
      setStage("loading");
      setIsAtNow(false);
      setHasMoved(false);
      setSpot(null);
    };
  }, [line, leg.from, leg.to, draw]);

  const minute = Math.floor(now / MINUTE);
  useEffect(() => {
    const night = scene.current?.map.getSource<ImageSource>("night");
    night?.updateImage({ url: nightPicture(minute * MINUTE) });
  }, [minute]);

  // The plane goes back to where it is now, or on to the destination.
  const isOpen = stage === "open";
  const canFly = !isCancelled;
  useEffect(() => {
    const current = scene.current;
    if (!isOpen || !canFly || !current) return;
    const start = current.shown;
    const move = animate(0, 1, {
      duration: wantsStill() ? 0 : 1.3,
      ease: [...TRAVEL],
      onUpdate: (share) => {
        const end = isAtNow ? latest.current.flown : 1;
        current.shown = start + (end - start) * share;
        draw();
      },
    });
    return () => move.stop();
  }, [isAtNow, isOpen, canFly, draw]);

  const isLit = isOpen && canFly;
  useEffect(() => {
    if (!isLit || wantsStill()) return;
    const run = animate(0, 1, {
      ...LIGHT_RUN,
      ease: [0.5, 0, 0.5, 1],
      repeat: Infinity,
      onUpdate: (share) => {
        if (scene.current) scene.current.light = share;
        draw();
      },
    });
    return () => run.stop();
  }, [isLit, draw]);

  /** Glides to a view of the route, the plane or the whole globe. */
  function goTo(view: "route" | "now" | "globe") {
    const box = boxRef.current;
    if (!box || !scene.current) return;
    const { map, opening } = scene.current;
    const at = placeOnRoute(line, flown).at;
    const camera = {
      route: opening.route,
      globe: opening.globe,
      now: { center: at, zoom: Math.min(5, opening.route.zoom + 0.9) },
    }[view];
    setHasMoved(view !== "route");
    setIsAtNow(view === "now" || (view === "globe" && isAtNow));
    setSpot(null);
    map.easeTo({
      ...camera,
      padding: paddingOf(roomIn(box)),
      duration: 1600,
      easing: (t) => t * t * t * (t * (t * 6 - 15) + 10),
    });
  }

  function zoomBy(steps: number) {
    const map = scene.current?.map;
    setHasMoved(true);
    map?.easeTo({ zoom: map.getZoom() + steps, duration: 450 });
  }

  if (stage === "failed") {
    return (
      <div className="absolute inset-0 bg-[#d3e7fc] lg:pt-[12vh] lg:pl-[440px]">
        <RouteMap from={leg.from} to={leg.to} />
      </div>
    );
  }

  const startsBelow = line[0][1] < line[line.length - 1][1];
  const times = {
    from: clockAt(leg.departs, flight.departsAt, now),
    to: clockAt(leg.arrives, flight.arrivesAt, now),
    plane: "",
  };

  return (
    <div
      ref={boxRef}
      data-stage={stage}
      // Nobody has to wait for the opening to end.
      onPointerDownCapture={() => finish.current?.()}
      onWheelCapture={() => finish.current?.()}
      onKeyDown={(event) => event.key === "Escape" && setSpot(null)}
      className="tracker-world absolute inset-0 overflow-hidden select-none"
    >
      <div className="tracker-sphere absolute inset-0">
        <div ref={shineRef} aria-hidden="true" className="tracker-glow" />
        <div
          ref={holderRef}
          aria-label={`Map of the flight from ${AIRPORTS[leg.from].city} to ${AIRPORTS[leg.to].city}`}
          className="!absolute inset-0"
        />
      </div>

      <svg
        ref={routeRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full fill-none"
      >
        <defs>
          <linearGradient id="flown" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7db4ff" />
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
          className={`[stroke-dasharray:0.1_10] ${isCancelled ? "stroke-muted" : "stroke-brand"}`}
        />
        {!isCancelled && (
          <>
            <path
              stroke="url(#flown)"
              strokeWidth="14"
              strokeLinecap="round"
              className="opacity-35 blur-[7px]"
            />
            <path
              stroke="url(#flown)"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <g className="opacity-(--light) motion-reduce:hidden">
              <path stroke="url(#light-tail)" strokeWidth="5" />
              <path
                stroke="url(#light-head)"
                strokeWidth="9"
                className="blur-[3px]"
              />
              <path stroke="url(#light-head)" strokeWidth="4" />
            </g>
          </>
        )}
      </svg>

      {(
        [
          { end: "from", ref: fromRef, isBelow: startsBelow, hasPlane: false },
          {
            end: "to",
            ref: toRef,
            isBelow: !startsBelow,
            hasPlane: canFly && !isAtNow,
          },
        ] as const
      ).map(({ end, ref, isBelow, hasPlane }) => (
        <div
          key={end}
          ref={ref}
          className={`tracker-city tracker-city-${end} pointer-events-none absolute top-0 left-0 size-0`}
        >
          <span className="tracker-dot absolute -top-[7px] -left-[7px] size-3.5 rounded-full border-[3px] border-white bg-brand shadow-[0_1px_6px_rgb(15_19_31/0.3)]" />
          <button
            type="button"
            aria-expanded={spot === end}
            onClick={() => setSpot(spot === end ? null : end)}
            style={{ [isBelow ? "top" : "bottom"]: hasPlane ? 28 : 16 }}
            className="tracker-label absolute left-0 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[13px] leading-4 font-medium whitespace-nowrap shadow-pill transition-colors hover:text-brand-text"
          >
            {AIRPORTS[leg[end]].city}
            <span className="font-normal text-body tabular-nums">
              {formatTime(times[end])}
            </span>
          </button>
        </div>
      ))}

      {isFlying && isOpen && !isAtNow && (
        <div
          ref={nowRef}
          className="pointer-events-none absolute top-0 left-0 size-0"
        >
          <button
            type="button"
            aria-label="Show where the plane is now"
            onClick={() => goTo("now")}
            className="tracker-now absolute -top-5 -left-5 flex size-10 items-center justify-center rounded-full"
          >
            <span className="size-3.5 rounded-full border-[3px] border-brand bg-white shadow-[0_1px_6px_rgb(15_19_31/0.3)]" />
          </button>
          <span className="tracker-row absolute top-1/2 left-4 -translate-y-1/2 rounded-full bg-brand px-2 py-0.5 text-xs font-medium text-white">
            Now
          </span>
        </div>
      )}

      {canFly && (
        <div
          ref={planeRef}
          className="tracker-plane pointer-events-none absolute top-0 left-0 size-0"
        >
          {isFlying && isAtNow && <span className="tracker-halo" />}
          <button
            type="button"
            aria-label="About this flight"
            aria-expanded={spot === "plane"}
            onClick={() => setSpot(spot === "plane" ? null : "plane")}
            className="absolute -top-[22px] -left-[22px] size-11 rounded-full"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-11 rotate-(--turn) fill-brand stroke-white stroke-[1.4] drop-shadow-[0_4px_8px_rgb(15_35_80/0.35)] [paint-order:stroke]"
            >
              <path
                d="M21 16v-2l-8-5V3.500C13 2.670 12.330 2 11.500 2S10 2.670 10 3.500V9l-8 5v2l8-2.500V19l-2 1.500V22l3.500-1 3.500 1v-1.500L13 19v-5.500Z"
                transform="translate(.5)"
              />
            </svg>
          </button>
        </div>
      )}

      {isOpen && spot && (
        <div ref={cardRef} className="absolute top-0 left-0 z-10 max-lg:z-20">
          <MapCard
            key={spot}
            spot={spot}
            flight={flight}
            progress={progress}
            localTime={times[spot]}
            onClose={() => setSpot(null)}
          />
        </div>
      )}

      {isOpen && (
        <div className="tracker-row absolute right-5 bottom-5 flex items-center gap-2 max-lg:right-4 max-lg:bottom-[calc(46%+16px)]">
          {(hasMoved || isAtNow) && (
            <button
              type="button"
              onClick={() => goTo("route")}
              className={`${controlClass} lg:px-4`}
            >
              <Route aria-hidden="true" className="size-4" />
              <span className="max-lg:sr-only">Whole route</span>
            </button>
          )}
          {isFlying && !isAtNow && (
            <button
              type="button"
              onClick={() => goTo("now")}
              className={`${controlClass} lg:px-4`}
            >
              <LocateFixed aria-hidden="true" className="size-4" />
              <span className="max-lg:sr-only">Where it is now</span>
            </button>
          )}
          <button
            type="button"
            aria-label="See the globe"
            onClick={() => goTo("globe")}
            className={controlClass}
          >
            <Globe aria-hidden="true" className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => zoomBy(-0.8)}
            className={`${controlClass} max-lg:hidden`}
          >
            <Minus aria-hidden="true" className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => zoomBy(0.8)}
            className={`${controlClass} max-lg:hidden`}
          >
            <Plus aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
