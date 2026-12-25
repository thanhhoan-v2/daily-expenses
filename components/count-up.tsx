"use client";

import { useEffect, useRef } from "react";
import { countAt } from "@/lib/count-up";
import { formatVnd } from "@/lib/money";

const COUNT_MS = 600;

export function CountUp({ value, from }: { value: number; from: number | null }) {
  const text = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = text.current;
    if (from === null || !el) return;
    const start = performance.now();
    // Written straight to the element: a React render per frame drops frames on a phone.
    let frame = requestAnimationFrame(function step(now) {
      const progress = (now - start) / COUNT_MS;
      el.textContent = formatVnd(countAt(from, value, progress));
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => {
      cancelAnimationFrame(frame);
      el.textContent = formatVnd(value);
    };
  }, [from, value]);

  return (
    <>
      <span ref={text} aria-hidden>
        {formatVnd(from ?? value)}
      </span>
      <span className="sr-only">{formatVnd(value)}</span>
    </>
  );
}
