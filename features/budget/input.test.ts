import { describe, expect, it } from "vitest";
import { categoryBudgetTotal, parseBudget } from "./input";

describe("parseBudget", () => {
  it("reads an amount, and an empty one as no budget", () => {
    expect(parseBudget({ source: "amount", amount: "5.000" })).toEqual({ ok: true, data: { source: "amount", amount: 5000 } });
    expect(parseBudget({ source: "amount", amount: " " })).toEqual({ ok: true, data: { source: "amount", amount: null } });
  });

  it("refuses zero and text", () => {
    expect(parseBudget({ source: "amount", amount: "0" }).ok).toBe(false);
    expect(parseBudget({ source: "amount", amount: "abc" }).ok).toBe(false);
  });

  it("leaves the saved amount alone when the categories decide", () => {
    expect(parseBudget({ source: "categories", amount: "5000" })).toEqual({ ok: true, data: { source: "categories" } });
  });
});

describe("categoryBudgetTotal", () => {
  const c = (monthlyBudget: number | null, archived = false) => ({ monthlyBudget, archived });

  it("adds up active categories that have a budget", () => {
    expect(categoryBudgetTotal([c(2000), c(null), c(500), c(9000, true)])).toBe(2500);
  });

  it("is null without any", () => {
    expect(categoryBudgetTotal([])).toBeNull();
    expect(categoryBudgetTotal([c(null), c(300, true)])).toBeNull();
  });
});
