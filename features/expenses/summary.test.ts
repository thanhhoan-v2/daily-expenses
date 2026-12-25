import { describe, expect, it } from "vitest";
import { balanceStatus, budgetStatus, calendarReplacesMeters, lastMonth, spentBy, groupByDay, totalsByCategory, DEFAULT_SPEND_RANGES, rangeLabels, spendColor } from "./summary";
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

describe("calendarReplacesMeters", () => {
  it("is only when neither the money you have nor a monthly budget is set", () => {
    expect(calendarReplacesMeters(balanceStatus(null, 100), budgetStatus(100, null))).toBe(true);
    expect(calendarReplacesMeters(balanceStatus(10000, 100), budgetStatus(100, null))).toBe(false);
    expect(calendarReplacesMeters(balanceStatus(null, 100), budgetStatus(100, 5000))).toBe(false);
    expect(calendarReplacesMeters(balanceStatus(10000, 100), budgetStatus(100, 5000))).toBe(false);
  });

  it("counts a balance of zero as set", () => {
    expect(calendarReplacesMeters(balanceStatus(0, 0), null)).toBe(false);
  });
});

describe("spentBy", () => {
  const later = [
    { amount: 2000, spentOn: "2027-01-01" },
    { amount: 300, spentOn: "2026-12-26" },
  ];

  it("leaves out an expense until its date", () => {
    expect(spentBy("2026-12-25", 9300, later)).toBe(7000);
    expect(spentBy("2026-12-26", 9300, later)).toBe(7300);
    expect(spentBy("2027-01-01", 9300, later)).toBe(9300);
  });

  it("is everything when nothing is planned", () => {
    expect(spentBy("2026-12-25", 7000, [])).toBe(7000);
  });
});

describe("lastMonth", () => {
  it("is the month of the latest planned expense", () => {
    expect(lastMonth("2026-12-25", [{ spentOn: "2027-02-03" }, { spentOn: "2026-12-30" }])).toBe("2027-02");
  });

  it("is never before this month", () => {
    expect(lastMonth("2026-12-25", [])).toBe("2026-12");
    expect(lastMonth("2026-12-25", [{ spentOn: "2026-12-30" }])).toBe("2026-12");
  });
});

describe("balanceStatus", () => {
  it("is null when the balance is not tracked", () => {
    expect(balanceStatus(null, 100)).toBeNull();
  });

  it("compares the month with the money there was before it", () => {
    expect(balanceStatus(7500, 2500)).toEqual({ balance: 7500, used: 0.25, over: false });
  });

  it("takes every planned expense off for the amount after planned, whatever the month", () => {
    const jan = { amount: 2000 };
    expect(balanceStatus(9900, 0, [jan])).toMatchObject({ balance: 9900, afterPlanned: 7900 });
    expect(balanceStatus(9900, 0, [jan, { amount: 500 }, { amount: 45 }])).toMatchObject({ balance: 9900, afterPlanned: 7355 });
  });

  it("fills the bar when nothing is left, and is over only below zero", () => {
    expect(balanceStatus(0, 2500)).toEqual({ balance: 0, used: 1, over: false });
    expect(balanceStatus(0, 0)).toEqual({ balance: 0, used: 1, over: false });
    expect(balanceStatus(-500, 2500)).toEqual({ balance: -500, used: 1, over: true });
    expect(balanceStatus(-5000, 2500)).toEqual({ balance: -5000, used: 1, over: true });
  });
});

describe("spendColor", () => {
  const [green, blue, orange, red] = DEFAULT_SPEND_RANGES.map((r) => r.color);

  it.each([
    [1, green],
    [199, green],
    [200, blue],
    [500, orange],
    [999, orange],
    [1000, red],
    [690_000, red],
  ])("gives %d the color of its range", (total, color) => {
    expect(spendColor(total, DEFAULT_SPEND_RANGES)).toBe(color);
  });

  it("works with a single range", () => {
    expect(spendColor(50, [{ from: 0, color: "#123456" }])).toBe("#123456");
  });
});

describe("rangeLabels", () => {
  it("describes any number of ranges", () => {
    expect(rangeLabels(DEFAULT_SPEND_RANGES)).toEqual(["<200k", "200k-500k", "500k-1tr", "1tr+"]);
    expect(rangeLabels(DEFAULT_SPEND_RANGES.slice(0, 2))).toEqual(["<200k", "200k+"]);
    expect(rangeLabels(DEFAULT_SPEND_RANGES.slice(0, 1))).toEqual(["Every day"]);
  });
});
