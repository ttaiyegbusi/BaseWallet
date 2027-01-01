import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { LeftCloud, RightCloud } from "@/components/sky";
import { DepthScene, Layer } from "@/features/sky/depth";
import { PlaneLights, TowerLights } from "@/features/sky/lights";
import { SkyClock } from "@/features/sky/sky-clock";
import { Stars } from "@/features/sky/stars";
import "@/features/sky/sky.css";

/**
 * The pictures are stand-ins drawn from the design. To use the originals,
 * replace the files in public/illustrations, and move the lights in
 * sky/lights.tsx to match. The scene-* classes are for the trip planner, which
 * moves the pictures away (see trips/move.css).
 */
const pictures = {
  plane: "/illustrations/plane-taking-off.svg",
  tower: "/illustrations/control-tower.svg",
  bushes: "/illustrations/bushes.svg",
};

interface PictureProps {
  src: string;
  width: number;
  height: number;
  /** The colour of the light on it. */
  light: string;
  className: string;
  children?: ReactNode;
}

/** A picture in the light of the sky, with its own lights on top. */
function Picture({
  src,
  width,
  height,
  light,
  className,
  children,
}: PictureProps) {
  return (
    <div className={`absolute ${className}`}>
      <div
        className="sky-lit relative isolate"
        style={{ "--picture": `url(${src})` } as CSSProperties}
      >
        <Image
          src={src}
          alt=""
          loading="eager"
          width={width}
          height={height}
          className="h-auto w-full"
        />
        <div className={`absolute inset-0 mix-blend-multiply ${light}`} />
      </div>
      {children}
    </div>
  );
}

/**
 * The sky at the top, and the ground with the plane and tower below. The picture
 * keeps its own height, so it stays still when the search box in front grows.
 * The sky follows the time of day, and the picture leans away from the mouse.
 */
export function HomeScene({ children }: { children: ReactNode }) {
  return (
    <div className="sky-scene relative isolate min-h-[1013px] grow rounded-t-[40px] pb-10 [overflow-anchor:none] sm:min-h-[886px] md:min-h-[932px] lg:min-h-[854px]">
      <div
        aria-hidden="true"
        className="sky-air absolute inset-x-0 top-0 -z-10 h-[1013px] overflow-hidden rounded-t-[40px] sm:h-[886px] md:h-[932px] lg:h-[854px]"
      >
        <DepthScene>
          <Layer depth={3}>
            <Stars />
          </Layer>
          <Layer depth={5}>
            <svg
              viewBox="0 0 80 80"
              className="sky-moon absolute top-[84px] left-[15%] size-[72px] overflow-visible max-md:top-4 max-md:left-[78%] max-md:size-11"
            >
              <defs>
                <radialGradient id="moon-halo">
                  <stop offset=".2" stopColor="#bcd3ff" stopOpacity=".3" />
                  <stop offset=".5" stopColor="#bcd3ff" stopOpacity=".11" />
                  <stop offset=".75" stopColor="#bcd3ff" stopOpacity=".03" />
                  <stop offset="1" stopColor="#bcd3ff" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="40" cy="40" r="120" fill="url(#moon-halo)" />
              <path
                fill="#f4f7ff"
                d="M52 8A34 34 0 1 0 72 52 28 28 0 0 1 52 8Z"
              />
            </svg>
            <div className="sky-suns absolute -inset-x-3 inset-y-0">
              <div className="sky-sun sky-sunrise absolute bottom-[88px] left-[4%] size-[132px] max-md:bottom-32 max-md:left-8 max-md:size-20" />
              <div className="sky-sun sky-sunset absolute right-[14%] bottom-[72px] size-[132px] max-md:right-24 max-md:bottom-28 max-md:size-20" />
            </div>
          </Layer>
          <Layer depth={6}>
            <RightCloud className="scene-cloud-right sky-cloud-right top-[64px] max-lg:-right-24 max-md:-right-44 lg:pointer-fine:-right-2" />
          </Layer>
          <Layer depth={10}>
            <LeftCloud className="scene-cloud-left sky-cloud-left top-[164px] max-lg:-left-32 max-md:-left-48 lg:pointer-fine:-left-3" />
          </Layer>
          <Layer depth={16}>
            <Picture
              src={pictures.plane}
              width={312}
              height={119}
              light="bg-(--sky-tint)"
              className="scene-plane bottom-[57px] left-[8%] w-[312px] max-md:bottom-28 max-md:left-4 max-md:w-52"
            >
              <PlaneLights />
            </Picture>
          </Layer>
          <Layer depth={9}>
            <Picture
              src={pictures.tower}
              width={171}
              height={410}
              light="bg-(--sky-tint)"
              className="scene-tower right-[25px] bottom-16 w-[72px] min-[1240px]:bottom-[103px] min-[1240px]:w-[min(171px,calc(50vw-515px))]"
            >
              <TowerLights />
            </Picture>
          </Layer>
          {/* A little past the edge for a mouse, so no gap opens beside them. */}
          <Layer depth={18}>
            <Picture
              src={pictures.bushes}
              width={308}
              height={205}
              light="bg-(--sky-ground)"
              className="scene-bushes-right right-0 bottom-0 w-52 min-[1240px]:w-[308px] pointer-fine:-right-5 min-[1240px]:pointer-fine:w-[328px]"
            />
            <Picture
              src={pictures.bushes}
              width={204}
              height={136}
              light="bg-(--sky-ground)"
              className="scene-bushes-left bottom-0 left-0 w-32 -scale-x-100 md:w-[204px] pointer-fine:-left-5 md:pointer-fine:w-[224px]"
            />
          </Layer>
        </DepthScene>
      </div>
      {children}
      <SkyClock />
    </div>
  );
}
