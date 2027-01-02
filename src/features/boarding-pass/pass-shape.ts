/** The size of a pass. Everything printed on it is placed by these units. */
export const PASS_WIDTH = 360;
export const PASS_HEIGHT = 584;
/** Where the blue part ends, and where the stub can be torn off. */
export const HEADER_HEIGHT = 244;
export const TEAR_Y = 446;

const CORNER = 26;
const NOTCH = 11;

/** The edge of the paper, with a notch on each side of the tear line. */
export const PASS_OUTLINE = [
  `M${CORNER} 0H${PASS_WIDTH - CORNER}`,
  `a${CORNER} ${CORNER} 0 0 1 ${CORNER} ${CORNER}V${TEAR_Y - NOTCH}`,
  `a${NOTCH} ${NOTCH} 0 0 0 0 ${NOTCH * 2}V${PASS_HEIGHT - CORNER}`,
  `a${CORNER} ${CORNER} 0 0 1 ${-CORNER} ${CORNER}H${CORNER}`,
  `a${CORNER} ${CORNER} 0 0 1 ${-CORNER} ${-CORNER}V${TEAR_Y + NOTCH}`,
  `a${NOTCH} ${NOTCH} 0 0 0 0 ${-NOTCH * 2}V${CORNER}`,
  `a${CORNER} ${CORNER} 0 0 1 ${CORNER} ${-CORNER}Z`,
].join("");

/** Fine lines that flow like wind behind the two airports, as on a banknote. */
export const WIND_LINES = Array.from({ length: 30 }, (_, line) => {
  const points: string[] = [];
  for (let x = -6; x <= PASS_WIDTH + 6; x += 6) {
    const y =
      34 +
      line * 4.6 +
      17 * Math.sin(x / 74 + line * 0.1) +
      6 * Math.sin(x / 31 - line * 0.16);
    points.push(`${x} ${y.toFixed(1)}`);
  }
  return `M${points.join("L")}`;
}).join("");
/** How strongly they show, from top to bottom. They end before small text. */
export const WIND_FADE: [place: number, strength: number][] = [
  [0.24, 0],
  [0.42, 1],
  [0.53, 0.8],
  [0.6, 0],
];

const asMask = (content: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PASS_WIDTH} ${PASS_HEIGHT}" preserveAspectRatio="none">${content}</svg>`,
  )}")`;

/** Keep the light on the paper, its edge, and the foil on the lines. */
export const PAPER_MASK = asMask(`<path d="${PASS_OUTLINE}"/>`);
export const RIM_MASK = asMask(
  `<clipPath id="p"><path d="${PASS_OUTLINE}"/></clipPath>` +
    `<path clip-path="url(#p)" d="${PASS_OUTLINE}" fill="none" stroke="#000" stroke-width="2.4"/>`,
);
export const FOIL_MASK = asMask(
  `<linearGradient id="f" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${HEADER_HEIGHT}">` +
    WIND_FADE.map(
      ([place, strength]) =>
        `<stop offset="${place}" stop-opacity="${strength * 0.6}"/>`,
    ).join("") +
    `</linearGradient>` +
    `<path d="${WIND_LINES}" fill="none" stroke="url(#f)" stroke-width="0.9"/>`,
);
