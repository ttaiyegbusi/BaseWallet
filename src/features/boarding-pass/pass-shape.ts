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

/** Fine lines that flow like wind over the blue part, as on a banknote. */
export const WIND_LINES = Array.from({ length: 44 }, (_, line) => {
  const points: string[] = [];
  for (let x = -6; x <= PASS_WIDTH + 6; x += 6) {
    const y =
      -34 +
      line * 7 +
      20 * Math.sin(x / 62 + line * 0.13) +
      9 * Math.sin(x / 27 - line * 0.21);
    points.push(`${x} ${y.toFixed(1)}`);
  }
  return `M${points.join("L")}`;
}).join("");

const asMask = (content: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PASS_WIDTH} ${PASS_HEIGHT}" preserveAspectRatio="none">${content}</svg>`,
  )}")`;

/** Keep the light on the paper, and the foil on the lines. */
export const PAPER_MASK = asMask(`<path d="${PASS_OUTLINE}"/>`);
export const FOIL_MASK = asMask(
  `<clipPath id="p"><path d="${PASS_OUTLINE}"/></clipPath>` +
    `<clipPath id="c" clip-path="url(#p)"><path d="M0 0H${PASS_WIDTH}V${HEADER_HEIGHT}H0Z"/></clipPath>` +
    `<g clip-path="url(#c)"><path d="${WIND_LINES}" fill="none" stroke="#000" stroke-width="1.1"/></g>`,
);
