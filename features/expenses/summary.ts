import { monthOf, type Ym, type Ymd } from "@/lib/dates";
import { formatVnd } from "@/lib/money";
import type { Expense } from "./types";

export type DayGroup = { day: Ymd; total: number; items: Expense[] };

/** Newest day first; inside a day, newest entry first. */
export function groupByDay(expenses: Expense[]): DayGroup[] {
  const byDay = new Map<Ymd, Expense[]>();
  for (const e of expenses) {
    const list = byDay.get(e.spentOn);
    if (list) list.push(e);
    else byDay.set(e.spentOn, [e]);
  }
  return [...byDay.entries()]
    .sort(([a], [b]) => (a < b ? 1 : a > b ? -1 : 0))
    .map(([day, items]) => ({
      day,
      total: sum(items),
      items: items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0)),
    }));
}

export type CategoryTotal = { categoryId: string; total: number; share: number };

/** Largest first; shares add up to 1 (or the list is empty). */
export function totalsByCategory(expenses: Expense[]): CategoryTotal[] {
  const totals = new Map<string, number>();
  for (const e of expenses) totals.set(e.categoryId, (totals.get(e.categoryId) ?? 0) + e.amount);
  const all = sum(expenses);
  return [...totals.entries()]
    .map(([categoryId, total]) => ({ categoryId, total, share: total / all }))
    .sort((a, b) => b.total - a.total);
}

export type BudgetStatus = {
  budget: number;
  spent: number;
  remaining: number;
  /** Fraction of the budget used, clamped to 0..1 for drawing. */
  used: number;
  over: boolean;
};

export function budgetStatus(spent: number, budget: number | null): BudgetStatus | null {
  if (budget === null || budget <= 0) return null;
  const remaining = budget - spent;
  return { budget, spent, remaining, used: Math.min(1, Math.max(0, spent / budget)), over: remaining < 0 };
}

/** `spentEver` counts expenses dated after today too; they come off on their date. */
export const spentBy = (today: Ymd, spentEver: number, planned: { amount: number; spentOn: Ymd }[]): number =>
  spentEver - sum(planned.filter((e) => e.spentOn > today));

export const lastMonth = (today: Ymd, planned: { spentOn: Ymd }[]): Ym =>
  planned.reduce((last, e) => (monthOf(e.spentOn) > last ? monthOf(e.spentOn) : last), monthOf(today));

export type BalanceStatus = { balance: number; used: number; over: boolean; afterPlanned?: number };

export function balanceStatus(balance: number | null, spentThisMonth: number, planned: { amount: number }[] = []): BalanceStatus | null {
  if (balance === null) return null;
  const before = balance + spentThisMonth;
  return {
    balance,
    used: before > 0 ? Math.min(1, spentThisMonth / before) : 1,
    over: balance < 0,
    ...(planned.length > 0 && { afterPlanned: balance - sum(planned) }),
  };
}

export const calendarReplacesMeters = (balance: BalanceStatus | null, budget: BudgetStatus | null): boolean => balance === null && budget === null;

export const sum = (items: { amount: number }[]) => items.reduce((t, e) => t + e.amount, 0);

/** Days from this total (in thousands) up to the next range get this color, a #rrggbb hex. */
export type SpendRange = { from: number; color: string };

/** Sorted, and the first one starts at 0. */
export const DEFAULT_SPEND_RANGES: SpendRange[] = [
  { from: 0, color: "#16a34a" },
  { from: 200, color: "#2563eb" },
  { from: 500, color: "#ea580c" },
  { from: 1000, color: "#dc2626" },
];

export const spendColor = (total: number, ranges: SpendRange[]) => (ranges.findLast((r) => total >= r.from) ?? ranges[0]).color;

export function rangeLabels(ranges: SpendRange[]): string[] {
  if (ranges.length === 1) return ["Every day"];
  return ranges.map(({ from }, i) => {
    if (i === 0) return `<${formatVnd(ranges[1].from)}`;
    const next = ranges[i + 1];
    return next ? `${formatVnd(from)}-${formatVnd(next.from)}` : `${formatVnd(from)}+`;
  });
}
