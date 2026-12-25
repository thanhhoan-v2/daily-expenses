import { describe, expect, it } from "vitest";
import { countAt } from "./count-up";

describe("countAt", () => {
  it("starts and ends on the exact amounts, even outside 0..1", () => {
    expect(countAt(100_000, 175_000, 0)).toBe(100_000);
    expect(countAt(100_000, 175_000, 1)).toBe(175_000);
    expect(countAt(100_000, 175_000, -1)).toBe(100_000);
    expect(countAt(100_000, 175_000, 2)).toBe(175_000);
  });

  it("moves one way only, in whole dong, up or down", () => {
    const steps = Array.from({ length: 11 }, (_, i) => i / 10);
    const up = steps.map((p) => countAt(0, 99_999, p));
    const down = steps.map((p) => countAt(99_999, 0, p));
    expect(up).toEqual([...up].sort((a, b) => a - b));
    expect(down).toEqual([...down].sort((a, b) => b - a));
    expect([...up, ...down].every(Number.isInteger)).toBe(true);
  });
});
