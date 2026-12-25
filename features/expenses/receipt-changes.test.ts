import { describe, expect, it } from "vitest";
import { NO_CHANGE, receiptChange } from "./receipt-changes";

const december = { month: "2026-12", total: 100_000, ids: ["a", "b"] };

describe("receiptChange", () => {
  it("prints the whole receipt the first time and when the month changes", () => {
    const whole = { reprint: true, newIds: [], countFrom: null };
    expect(receiptChange(null, december)).toEqual(whole);
    expect(receiptChange({ month: "2026-11", total: 5, ids: ["z"] }, december)).toEqual(whole);
  });

  it("stays still when nothing changed", () => {
    expect(receiptChange(december, december)).toEqual(NO_CHANGE);
  });

  it("types in only the added expense and counts from the old total", () => {
    const now = { month: "2026-12", total: 175_000, ids: ["c", "a", "b"] };
    expect(receiptChange(december, now)).toEqual({ reprint: false, newIds: ["c"], countFrom: 100_000 });
  });

  it("counts down after a delete, with no new lines", () => {
    const now = { month: "2026-12", total: 40_000, ids: ["a"] };
    expect(receiptChange(december, now)).toEqual({ reprint: false, newIds: [], countFrom: 100_000 });
  });
});
