import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

const LETTER_MS = 38;
const PAUSE_MS = 2_600;

/** Types out one example after the other. Starts with the first one whole. */
export function useTypedExamples(examples: string[]): string {
  const [typed, setTyped] = useState({
    index: 0,
    length: examples[0].length,
  });
  const reduceMotion = useReducedMotion();
  const example = examples[typed.index];
  const isWhole = typed.length >= example.length;

  useEffect(() => {
    if (reduceMotion) return;
    const timer = setTimeout(
      () =>
        setTyped(({ index, length }) =>
          isWhole
            ? { index: (index + 1) % examples.length, length: 1 }
            : { index, length: length + 1 },
        ),
      isWhole ? PAUSE_MS : LETTER_MS,
    );
    return () => clearTimeout(timer);
  }, [typed, isWhole, examples, reduceMotion]);

  return example.slice(0, typed.length);
}
