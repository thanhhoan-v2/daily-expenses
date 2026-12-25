import { describe, expect, it } from "vitest";
import { parseExpenseChange, parseNewExpense, parseMonthEdit, parseSpendLimits } from "./input";

const CAT = "5e7aa258-05a7-4487-98fc-6f9afb1e7109";
const today = "2026-12-12";

describe("parseNewExpense", () => {
  it("accepts a full expense", () => {
    expect(parseNewExpense({ amount: "35.000", categoryId: CAT, spentOn: "2026-12-10", note: " latte " }, today)).toEqual({
      ok: true,
      data: { amount: 35000, categoryId: CAT, spentOn: "2026-12-10", note: "latte" },
    });
  });

  it("defaults the date to today and an empty note to null", () => {
    expect(parseNewExpense({ amount: "35000", categoryId: CAT, spentOn: "", note: "" }, today)).toEqual({
      ok: true,
      data: { amount: 35000, categoryId: CAT, spentOn: today, note: null },
    });
    expect(parseNewExpense({ amount: "35000", categoryId: CAT }, today)).toMatchObject({ ok: true, data: { spentOn: today } });
  });

  it("rejects a missing or zero amount", () => {
    expect(parseNewExpense({ categoryId: CAT }, today)).toMatchObject({ ok: false, error: "Enter an amount above 0 ₫." });
    expect(parseNewExpense({ amount: "0", categoryId: CAT }, today)).toMatchObject({ ok: false });
  });

  it("rejects a missing category", () => {
    expect(parseNewExpense({ amount: "1000", categoryId: "" }, today)).toMatchObject({ ok: false, error: "Pick a category." });
  });

  it("rejects an impossible date and a long note", () => {
    expect(parseNewExpense({ amount: "1000", categoryId: CAT, spentOn: "2026-02-30" }, today).ok).toBe(false);
    expect(parseNewExpense({ amount: "1000", categoryId: CAT, note: "x".repeat(201) }, today).ok).toBe(false);
  });
});

describe("parseExpenseChange", () => {
  it("applies only the fields given", () => {
    expect(parseExpenseChange({ amount: "50000" })).toEqual({ ok: true, data: { amount: 50000 } });
    expect(parseExpenseChange({ spentOn: "2026-12-01", note: null })).toEqual({ ok: true, data: { spentOn: "2026-12-01" } });
  });

  it("clears the note when given empty", () => {
    expect(parseExpenseChange({ note: "" })).toEqual({ ok: true, data: { note: null } });
  });

  it("refuses an empty change and bad values", () => {
    expect(parseExpenseChange({})).toMatchObject({ ok: false });
    expect(parseExpenseChange({ amount: "abc" })).toMatchObject({ ok: false });
    expect(parseExpenseChange({ categoryId: "Food" })).toMatchObject({ ok: false });
  });
});

describe("parseMonthEdit", () => {
  const a = "11111111-1111-4111-8111-111111111111";
  const row = { id: a, amount: "45000", categoryId: a, spentOn: "2026-12-24", note: "" };

  it("validates every expense like the form does", () => {
    expect(parseMonthEdit({ save: [row], remove: [a] }, "2026-12-25")).toEqual({
      ok: true,
      data: { save: [{ id: a, amount: 45000, categoryId: a, spentOn: "2026-12-24", note: null }], remove: [a] },
    });
    expect(parseMonthEdit({ save: [row, { ...row, amount: "0" }], remove: [] }, "2026-12-25").ok).toBe(false);
  });

  it("refuses bad ids and an empty edit", () => {
    expect(parseMonthEdit({ save: [{ ...row, id: "x" }], remove: [] }, "2026-12-25").ok).toBe(false);
    expect(parseMonthEdit({ save: [], remove: ["x"] }, "2026-12-25").ok).toBe(false);
    expect(parseMonthEdit({ save: [], remove: [] }, "2026-12-25").ok).toBe(false);
  });
});

describe("parseSpendLimits", () => {
  it("reads three rising amounts", () => {
    expect(parseSpendLimits(["50000", "200.000", "1.000.000"])).toEqual({ ok: true, data: [50_000, 200_000, 1_000_000] });
  });

  it("goes back to the defaults when all are empty", () => {
    expect(parseSpendLimits(["", " ", ""])).toEqual({ ok: true, data: null });
  });

  it.each([
    [["200", "", "1000"]],
    [["0", "500", "1000"]],
    [["500", "200", "1000"]],
    [["200", "500", "500"]],
  ] as [[string, string, string]][])("refuses %j", (raw) => {
    expect(parseSpendLimits(raw).ok).toBe(false);
  });
});
