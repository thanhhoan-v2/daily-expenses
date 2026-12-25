import { parseVnd } from "@/lib/money";
import { fail, ok, type Result } from "@/lib/result";
import type { BudgetSettings } from "./types";

/** With the categories as source the typed amount is not looked at; undefined leaves the saved one alone. */
export function parseBudget(raw: { source: string; amount: string }): Result<Omit<BudgetSettings, "amount"> & { amount?: number | null }> {
  if (raw.source === "categories") return ok({ source: "categories" });
  const text = raw.amount.trim();
  const amount = text === "" ? null : parseVnd(text);
  if (text !== "" && amount === null) return fail("Enter a budget above 0, or leave it empty for no budget.");
  return ok({ source: "amount", amount });
}

/** Null when no category has a budget: then there is no total either. */
export function categoryBudgetTotal(categories: { archived: boolean; monthlyBudget: number | null }[]): number | null {
  const total = categories.reduce((t, c) => t + (c.archived ? 0 : (c.monthlyBudget ?? 0)), 0);
  return total > 0 ? total : null;
}
