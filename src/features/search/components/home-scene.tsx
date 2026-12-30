import Image from "next/image";
import type { ReactNode } from "react";
import { LeftCloud, RightCloud } from "@/components/sky";

/**
 * The pictures are stand-ins drawn from the design. To use the originals,
 * replace the files in public/illustrations. The scene-* classes are for the
 * trip planner, which moves the pictures away (see trips/move.css).
 */
const pictures = {
  plane: "/illustrations/plane-taking-off.svg",
  tower: "/illustrations/control-tower.svg",
  bushes: "/illustrations/bushes.svg",
};

/**
 * The sky at the top, and the ground with the plane and tower below. The picture
 * keeps its own height, so it stays still when the search box in front grows.
 */
export function HomeScene({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate min-h-[1013px] bg-white pb-10 [overflow-anchor:none] sm:min-h-[886px] md:min-h-[932px] lg:min-h-[854px]">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[1013px] overflow-hidden rounded-t-[40px] sm:h-[886px] md:h-[932px] lg:h-[854px]"
      >
        <div className="absolute inset-x-0 top-0 h-[310px] bg-linear-to-b from-[#afd4fb] via-[#cee5fd] via-50% to-white" />
        <LeftCloud className="scene-cloud-left top-[164px] max-lg:-left-32 max-md:-left-48" />
        <RightCloud className="scene-cloud-right top-[64px] max-lg:-right-24 max-md:-right-44" />
        <Image
          src={pictures.plane}
          alt=""
          loading="eager"
          width={312}
          height={119}
          className="scene-plane absolute bottom-[57px] left-[8%] max-md:bottom-28 max-md:left-4 max-md:w-52"
        />
        <Image
          src={pictures.tower}
          alt=""
          loading="eager"
          width={171}
          height={410}
          className="scene-tower absolute right-[25px] bottom-16 h-auto w-[72px] min-[1240px]:bottom-[103px] min-[1240px]:w-[min(171px,calc(50vw-515px))]"
        />
        <Image
          src={pictures.bushes}
          alt=""
          loading="eager"
          width={308}
          height={205}
          className="scene-bushes-right absolute right-0 bottom-0 max-[1239px]:w-52"
        />
        <Image
          src={pictures.bushes}
          alt=""
          loading="eager"
          width={204}
          height={136}
          className="scene-bushes-left absolute bottom-0 left-0 -scale-x-100 max-md:w-32"
        />
      </div>
      {children}
    </div>
  );
}
