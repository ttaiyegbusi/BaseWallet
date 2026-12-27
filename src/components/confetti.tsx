"use client";

import confetti from "canvas-confetti";
import { useEffect, useRef } from "react";

const POUR_MS = 2200;
const PIECES_PER_SECOND = 90;
const COLORS = [
  "#3d88f6",
  "#8ed8f2",
  "#f7cf6b",
  "#f2857f",
  "#b9a5f0",
  "#ffffff",
];

/**
 * Confetti that falls once from above the screen. Not shown to people who ask
 * for less motion. Inside a dialog, it falls in front of the dialog.
 */
export function Confetti() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const fire = confetti.create(canvasRef.current, {
      resize: true,
      disableForReducedMotion: true,
    });
    // More on a wide screen, so it looks as full as on a phone.
    const rate = PIECES_PER_SECOND * Math.min(2, window.innerWidth / 700);
    const start = performance.now();
    let dropped = 0;
    let frame = requestAnimationFrame(function pour(now) {
      const elapsed = Math.min(now - start, POUR_MS);
      for (; dropped < (elapsed / 1000) * rate; dropped++) {
        void fire({
          particleCount: 1,
          origin: { x: Math.random(), y: -0.05 },
          angle: 270,
          spread: 80,
          startVelocity: 8 + Math.random() * 10,
          gravity: 1.3 + Math.random() * 0.8,
          drift: Math.random() - 0.5,
          scalar: 0.8 + Math.random() * 0.5,
          ticks: 330,
          colors: [COLORS[dropped % COLORS.length]],
        });
      }
      if (elapsed < POUR_MS) frame = requestAnimationFrame(pour);
    });

    return () => {
      cancelAnimationFrame(frame);
      fire.reset();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 size-full"
    />
  );
}
