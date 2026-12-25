"use client";

import { useEffect, useState } from "react";
import { countAt } from "@/lib/count-up";
import { formatVnd } from "@/lib/money";

const COUNT_MS = 600;

export function CountUp({ value, from }: { value: number; from: number | null }) {
  const [shown, setShown] = useState(from ?? value);

  useEffect(() => {
    if (from === null) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const progress = still ? 1 : (now - start) / COUNT_MS;
      setShown(countAt(from, value, progress));
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [from, value]);

  return (
    <>
      <span aria-hidden>{formatVnd(from === null ? value : shown)}</span>
      <span className="sr-only">{formatVnd(value)}</span>
    </>
  );
}
