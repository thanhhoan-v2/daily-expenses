import { describe, expect, it } from "vitest";
import { NO_CHANGE, receiptChange } from "./receipt-changes";

const december = { month: "2026-12", total: 100_000, ids: ["a", "b"] };

describe("receiptChange", () => {
  it("prints the whole receipt the first time", () => {
    expect(receiptChange(null, december)).toEqual({ ...NO_CHANGE, reprint: true });
  });

  it("fills in only the amounts when the month changes, without counting from the other month", () => {
    expect(receiptChange({ month: "2026-11", total: 5, ids: ["z"] }, december)).toEqual({ ...NO_CHANGE, newMonth: true });
  });

  it("stays still when nothing changed", () => {
    expect(receiptChange(december, december)).toEqual(NO_CHANGE);
  });

  it("types in only the added expense and counts from the old total", () => {
    const now = { month: "2026-12", total: 175_000, ids: ["c", "a", "b"] };
    expect(receiptChange(december, now)).toEqual({ ...NO_CHANGE, newIds: ["c"], countFrom: 100_000 });
  });

  it("counts down after a delete, with no new lines", () => {
    const now = { month: "2026-12", total: 40_000, ids: ["a"] };
    expect(receiptChange(december, now)).toEqual({ ...NO_CHANGE, countFrom: 100_000 });
  });
});
