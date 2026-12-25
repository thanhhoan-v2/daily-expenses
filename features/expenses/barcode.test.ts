import { describe, expect, it } from "vitest";
import { barcode } from "./barcode";

const filledShare = (used: number) => {
  const bars = barcode(used);
  const width = (list: typeof bars) => list.reduce((t, b) => t + b.width, 0);
  return width(bars.filter((b) => b.filled)) / width(bars);
};

describe("barcode", () => {
  it("is empty with nothing spent and full at the budget", () => {
    expect(filledShare(0)).toBe(0);
    expect(filledShare(1)).toBe(1);
  });

  it("fills a share of the width close to the share used", () => {
    for (const used of [0.1, 0.25, 0.5, 0.7, 0.95]) expect(Math.abs(filledShare(used) - used)).toBeLessThan(0.03);
  });

  it("fills from the left without gaps", () => {
    const bars = barcode(0.6);
    const firstEmpty = bars.findIndex((b) => !b.filled);
    expect(bars.slice(firstEmpty).some((b) => b.filled)).toBe(false);
  });
});
