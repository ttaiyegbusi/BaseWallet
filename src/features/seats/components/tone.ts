/** The colour theme for a flight: blue for the first, purple for the next. */
export function toneOf(flightIndex: number): "blue" | "purple" {
  return flightIndex % 2 === 0 ? "blue" : "purple";
}
