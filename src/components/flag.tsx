const STRIPES: Record<
  string,
  { colors: [string, string, string]; isHorizontal?: boolean }
> = {
  NG: { colors: ["#1b7a43", "#fff", "#1b7a43"] },
  FR: { colors: ["#1f4fa3", "#fff", "#d3202f"] },
  IT: { colors: ["#1b7a43", "#fff", "#d3202f"] },
  IE: { colors: ["#1b9a5b", "#fff", "#f28c38"] },
  DE: { colors: ["#1a1a1a", "#d3202f", "#fc0"], isHorizontal: true },
  GH: { colors: ["#d3202f", "#fcd116", "#1b7a43"], isHorizontal: true },
};

function UnionJack() {
  return (
    <>
      <path fill="#1f4fa3" d="M0 0h20v20H0z" />
      <path stroke="#fff" strokeWidth="4" d="m0 0 20 20M20 0 0 20" />
      <path stroke="#d3202f" strokeWidth="1.3" d="m0 0 20 20M20 0 0 20" />
      <path stroke="#fff" strokeWidth="6" d="M10 0v20M0 10h20" />
      <path stroke="#d3202f" strokeWidth="3.5" d="M10 0v20M0 10h20" />
    </>
  );
}

interface FlagProps {
  /** Two-letter country code. Anything without stripes here is drawn as GB. */
  country: string;
  className?: string;
}

/** A round flag. Always shown next to a name, so it is hidden from readers. */
export function Flag({ country, className = "" }: FlagProps) {
  const stripes = STRIPES[country];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={`rounded-full ${className}`}
    >
      {stripes ? (
        stripes.colors.map((color, index) => (
          <rect
            key={index}
            fill={color}
            {...(stripes.isHorizontal
              ? { y: index * 6.67, width: 20, height: 6.67 }
              : { x: index * 6.67, width: 6.67, height: 20 })}
          />
        ))
      ) : (
        <UnionJack />
      )}
      {country === "GH" && (
        <path d="m10 6.800 .9 2.200h2.300l-1.900 1.500.7 2.300-2-1.400-2 1.400.7-2.300L6.800 9h2.300Z" />
      )}
    </svg>
  );
}
