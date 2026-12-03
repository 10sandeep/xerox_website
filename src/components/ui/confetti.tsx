"use client";

import confetti from "canvas-confetti";
import { useEffect } from "react";

export function OrderConfetti() {
  useEffect(() => {
    const end = Date.now() + 2200;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#88aaee", "#a78bfa", "#34d399", "#fbbf24", "#f87171"],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#88aaee", "#a78bfa", "#34d399", "#fbbf24", "#f87171"],
      });

      if (Date.now() < end) requestAnimationFrame(frame);
    };

    frame();
  }, []);

  return null;
}
