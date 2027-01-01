/** Lie over the pictures in public/illustrations, and use their coordinates. */
const COVER = "absolute inset-0 size-full overflow-visible";

/** The windows come on from the top down. sky.css has the timing. */
export function TowerLights() {
  return (
    <svg viewBox="1396 460 192 460" className={COVER}>
      <defs>
        <radialGradient id="tower-halo">
          <stop stopColor="#ffd48a" stopOpacity=".5" />
          <stop offset=".45" stopColor="#ffc46b" stopOpacity=".16" />
          <stop offset="1" stopColor="#ffc46b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tower-lamp" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffe9b8" />
          <stop offset="1" stopColor="#ffc061" />
        </linearGradient>
        <radialGradient id="tower-beacon">
          <stop stopColor="#ff5a4e" stopOpacity=".75" />
          <stop offset="1" stopColor="#ff5a4e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        className="sky-light sky-halo"
        cx="1491"
        cy="535"
        rx="190"
        ry="130"
        fill="url(#tower-halo)"
      />
      <g className="sky-light" fill="url(#tower-lamp)">
        <path d="m1430 520 61-6 66 6 17 17-8 21-11-6-65-4.500-63 4-11 6-7-19Z" />
        <path
          fill="none"
          stroke="#8a5a22"
          strokeOpacity=".55"
          d="m1431.500 524 4.500 20.500M1491.500 515v29M1554.500 523l-4.500 26"
        />
      </g>
      <g className="sky-light [--wait:0.35s]" fill="url(#tower-lamp)">
        <path d="M1451.500 562l15.500-.5v13l9 54.500-13.500 1-11-55ZM1516 561l15 .5v13l-11.500 55-13.500-.500 10-55Z" />
        <path
          opacity=".8"
          d="M1410 569.500l5-2.500v20.500l18 24.500 10.500 19-4 3-10-18-19.500-25ZM1573 569.500l-6-2.500v20.500l-19 24.500-10 19 5.500 3.500 9-18 20-26Z"
        />
      </g>
      <g className="sky-light [--wait:0.7s]" fill="url(#tower-lamp)">
        <path d="M1450.500 687h5v15h-5zM1466 686h18v16h-18zM1497.500 685.500h17.500v16.500h-17.500zM1526.500 686h4v16h-4z" />
        <path
          fill="none"
          stroke="#8a5a22"
          strokeOpacity=".55"
          d="M1450.500 693.500h5M1466 693h18M1497.500 693.500h17.500M1526.500 694.500h4"
        />
      </g>
      <g className="sky-light [--wait:1.05s]">
        <g className="sky-beacon">
          <circle cx="1491" cy="462" r="22" fill="url(#tower-beacon)" />
          <circle cx="1491" cy="462" r="3.200" fill="#ff8378" />
        </g>
      </g>
    </svg>
  );
}

export function PlaneLights() {
  return (
    <svg viewBox="130 838 350 134" className={COVER}>
      <defs>
        <radialGradient id="plane-glow">
          <stop stopColor="#fff" stopOpacity=".9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="plane-red">
          <stop stopColor="#ff5a4e" stopOpacity=".9" />
          <stop offset="1" stopColor="#ff5a4e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g
        className="sky-light [--wait:0.5s]"
        stroke="#ffd98f"
        strokeLinecap="round"
      >
        <path
          strokeWidth="7"
          strokeOpacity=".22"
          d="m328 902.500 34.500-15.500M404 867.500l37-16.500"
        />
        <path
          strokeWidth="2.400"
          d="m328 902.500 34.500-15.500M404 867.500l37-16.500"
        />
      </g>
      <g className="sky-light [--wait:0.9s]">
        <circle cx="408" cy="917" r="9" fill="url(#plane-red)" />
        <circle cx="408" cy="917" r="1.800" fill="#ffb0aa" />
        <g className="sky-strobe">
          <circle cx="281" cy="901" r="12" fill="url(#plane-glow)" />
          <circle cx="281" cy="901" r="1.800" fill="#fff" />
        </g>
      </g>
    </svg>
  );
}
