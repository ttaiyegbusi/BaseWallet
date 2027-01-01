interface Star {
  /** Across in percent, and down in pixels. */
  x: number;
  y: number;
  size: number;
  brightness: number;
}

/** The title is here on a wide screen, so only faint stars are behind it. */
const isBehindTitle = ({ x, y }: Star) => x > 27 && x < 73 && y > 85 && y < 300;

/** The same stars on the server and in the browser, spread without clumps. */
function scatter(count: number, seed: number): Star[] {
  const part = (index: number, step: number) =>
    Math.round((((index + seed) * step) % 1) * 1000) / 1000;
  return Array.from({ length: count }, (_, index) => {
    const height = part(index, 0.5698403);
    const light = part(index, 0.3819661);
    return {
      x: Math.round(part(index, 0.7548777) * 1000) / 10,
      // More of them high up, where the sky is darkest.
      y: Math.round(12 + height ** 1.5 * 560),
      size: 0.6 + Math.round(light ** 4 * 100) / 100,
      brightness: 0.35 + Math.round(light * 60) / 100,
    };
  }).filter((star) => !isBehindTitle(star));
}

/** Each group twinkles at its own pace. */
const GROUPS = [scatter(64, 1), scatter(26, 97), scatter(22, 211)];

export function Stars() {
  return (
    <div className="sky-stars absolute inset-0">
      {GROUPS.map((stars, group) => (
        <svg key={group} className="absolute inset-0 size-full" fill="#fff">
          {stars.map(({ x, y, size, brightness }, index) => (
            <circle
              key={index}
              cx={`${x}%`}
              cy={y}
              r={size}
              opacity={brightness}
            />
          ))}
        </svg>
      ))}
    </div>
  );
}
