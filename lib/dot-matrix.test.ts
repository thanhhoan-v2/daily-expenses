import { describe, expect, it } from "vitest";
import { dotCells, dotPath, DOT_CELLS } from "./dot-matrix";
import { formatVnd } from "./money";

const dots = (path: string) => [...path.matchAll(/M([\d.]+) ([\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)]);

describe("dotPath", () => {
  it("prints against the right edge", () => {
    const xs = dots(dotPath("1", DOT_CELLS)).map(([x]) => x);
    expect(Math.min(...xs)).toBeGreaterThan((DOT_CELLS - 1) * 6);
    expect(Math.max(...xs)).toBeLessThan(DOT_CELLS * 6 - 1);
  });

  it("has a shape for every character an amount can have", () => {
    for (const char of new Set(formatVnd(1_234_567_890) + "k")) expect(dots(dotPath(char, 1)).length).toBeGreaterThan(5);
  });

  it("gives each character its own shape", () => {
    const chars = [..."0123456789ktr"];
    expect(new Set(chars.map((c) => dotPath(c, 1))).size).toBe(chars.length);
  });

  it("prints nothing for no text", () => {
    expect(dotPath("", DOT_CELLS)).toBe("");
  });
});

describe("dotCells", () => {
  it("keeps the display one width and grows only for an amount that does not fit", () => {
    expect(dotCells("45k")).toBe(DOT_CELLS);
    expect(dotCells("1234tr567")).toBe(9);
  });
});
