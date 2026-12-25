import { describe, expect, it } from "vitest";
import { budgetStatus, groupByDay, totalsByCategory, DEFAULT_SPEND_LIMITS, spendLevel, spendRanges } from "./summary";
import type { Expense } from "./types";

const e = (id: string, amount: number, categoryId: string, spentOn: string, createdAt: string): Expense => ({
  id,
  amount,
  categoryId,
  note: null,
  spentOn,
  createdAt,
});

const sample = [
  e("a", 45000, "food", "2026-12-10", "2026-12-10T05:00:00Z"),
  e("b", 30000, "coffee", "2026-12-12", "2026-12-12T02:00:00Z"),
  e("c", 120000, "food", "2026-12-12", "2026-12-12T09:00:00Z"),
  e("d", 5000, "coffee", "2026-12-10", "2026-12-10T08:00:00Z"),
];

describe("groupByDay", () => {
  it("groups newest day first with day totals, newest entry first within a day", () => {
    const groups = groupByDay(sample);
    expect(groups.map((g) => [g.day, g.total])).toEqual([
      ["2026-12-12", 150000],
      ["2026-12-10", 50000],
    ]);
    expect(groups[0].items.map((x) => x.id)).toEqual(["c", "b"]);
    expect(groups[1].items.map((x) => x.id)).toEqual(["d", "a"]);
  });

  it("returns nothing for no expenses", () => {
    expect(groupByDay([])).toEqual([]);
  });
});

describe("totalsByCategory", () => {
  it("sums per category, largest first, with shares of the month", () => {
    expect(totalsByCategory(sample)).toEqual([
      { categoryId: "food", total: 165000, share: 0.825 },
      { categoryId: "coffee", total: 35000, share: 0.175 },
    ]);
  });

  it("returns nothing for no expenses", () => {
    expect(totalsByCategory([])).toEqual([]);
  });
});

describe("budgetStatus", () => {
  it("is null without a budget", () => {
    expect(budgetStatus(100, null)).toBeNull();
  });

  it("reports what is left under budget", () => {
    expect(budgetStatus(4_000_000, 10_000_000)).toEqual({
      budget: 10_000_000,
      spent: 4_000_000,
      remaining: 6_000_000,
      used: 0.4,
      over: false,
    });
  });

  it("reports overspend and caps the bar at full", () => {
    const s = budgetStatus(12_000_000, 10_000_000)!;
    expect(s.over).toBe(true);
    expect(s.remaining).toBe(-2_000_000);
    expect(s.used).toBe(1);
  });

  it("treats exactly on budget as not over", () => {
    expect(budgetStatus(10_000_000, 10_000_000)!.over).toBe(false);
  });
});

describe("spendLevel", () => {
  it.each([
    [1, "low"],
    [199, "low"],
    [200, "medium"],
    [499, "medium"],
    [500, "high"],
    [999, "high"],
    [1000, "top"],
    [690_000, "top"],
  ])("puts %d in %s", (total, level) => {
    expect(spendLevel(total, DEFAULT_SPEND_LIMITS)).toBe(level);
  });
});

describe("spendRanges", () => {
  it("labels the ranges from the limits", () => {
    expect(spendRanges(DEFAULT_SPEND_LIMITS).map((r) => r.label)).toEqual(["<200", "200-500", "500-1k", "1k+"]);
    expect(spendRanges([50_000, 200_000, 1_500_000]).map((r) => r.label)).toEqual(["<50k", "50k-200k", "200k-1tr5", "1tr5+"]);
  });
});
