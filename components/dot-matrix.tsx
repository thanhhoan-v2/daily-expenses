"use client";

import { useEffect, useRef } from "react";
import { countAt } from "@/lib/count-up";
import { DOT_ROWS, dotCells, dotGrid, dotPath, dotWidth } from "@/lib/dot-matrix";
import { formatVnd } from "@/lib/money";

const COUNT_MS = 600;

/** An amount in lamps. `value` null leaves them off, for loading. Counts up from `from`. */
export function DotMatrix({ value, from = null }: { value: number | null; from?: number | null }) {
  const lit = useRef<SVGPathElement>(null);
  const text = value === null ? "" : formatVnd(value);
  const cells = dotCells(text);

  useEffect(() => {
    const el = lit.current;
    if (from === null || value === null || !el) return;
    const start = performance.now();
    // Written straight to the element: a React render per frame drops frames on a phone.
    let frame = requestAnimationFrame(function step(now) {
      const progress = (now - start) / COUNT_MS;
      el.setAttribute("d", dotPath(formatVnd(countAt(from, value, progress)), cells));
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => {
      cancelAnimationFrame(frame);
      el.setAttribute("d", dotPath(formatVnd(value), cells));
    };
  }, [from, value, cells]);

  return (
    <svg
      viewBox={`0 0 ${dotWidth(cells)} ${DOT_ROWS}`}
      preserveAspectRatio="xMaxYMid meet"
      aria-hidden
      fill="none"
      strokeWidth={0.84}
      strokeLinecap="round"
      className="ml-auto block h-[46px] max-w-full"
    >
      <path d={dotGrid(cells)} className="stroke-display-dot" />
      <path ref={lit} d={dotPath(from === null ? text : formatVnd(from), cells)} className="stroke-display-foreground" />
    </svg>
  );
}
