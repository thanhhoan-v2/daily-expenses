import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getCategories } from "@/features/categories/data";
import { db } from "@/lib/db";
import { categoryBudgetTotal } from "./input";
import type { BudgetSettings } from "./types";

/** Cache tag on the budget read; `service.ts` expires it on each write. */
export const BUDGET_TAG = "budget";

export async function getBudgetSettings(): Promise<BudgetSettings> {
  "use cache";
  cacheTag(BUDGET_TAG);
  cacheLife("hours");
  const { data, error } = await db().from("settings").select("monthly_budget, budget_from_categories").eq("id", 1).maybeSingle();
  if (error) throw new Error(`Load budget: ${error.message}`);
  const row = data as { monthly_budget: unknown; budget_from_categories: unknown } | null;
  const amount = row?.monthly_budget;
  return {
    source: row?.budget_from_categories === true ? "categories" : "amount",
    amount: typeof amount === "number" && amount > 0 ? amount : null,
  };
}

/** The total budget for a month, whichever way it is set. */
export async function getBudget(): Promise<number | null> {
  const { source, amount } = await getBudgetSettings();
  return source === "categories" ? categoryBudgetTotal(await getCategories()) : amount;
}
