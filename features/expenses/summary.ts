import type { Ymd } from "@/lib/dates";
import { formatShortVnd } from "@/lib/money";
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

export const sum = (items: { amount: number }[]) => items.reduce((t, e) => t + e.amount, 0);

export type SpendLevel = "low" | "medium" | "high" | "top";

/** Where medium, high and top start, in dong. */
export type SpendLimits = [medium: number, high: number, top: number];

export const DEFAULT_SPEND_LIMITS: SpendLimits = [200, 500, 1000];

export function spendLevel(total: number, [medium, high, top]: SpendLimits): SpendLevel {
  if (total >= top) return "top";
  if (total >= high) return "high";
  return total >= medium ? "medium" : "low";
}

export function spendRanges(limits: SpendLimits): { level: SpendLevel; label: string }[] {
  const [medium, high, top] = limits.map(formatShortVnd);
  return [
    { level: "low", label: `<${medium}` },
    { level: "medium", label: `${medium}-${high}` },
    { level: "high", label: `${high}-${top}` },
    { level: "top", label: `${top}+` },
  ];
}
