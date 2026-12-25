import "server-only";
import { revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import { fail, NETWORK_ERROR, ok, type Result } from "@/lib/result";
import { BUDGET_TAG } from "./data";
import { parseBudget } from "./input";

export async function setBudget(raw: { source: string; amount: string }): Promise<Result<null>> {
  const budget = parseBudget(raw);
  if (!budget.ok) return budget;
  const { source, amount } = budget.data;
  const { error } = await db()
    .from("settings")
    .upsert({ id: 1, budget_from_categories: source === "categories", ...(amount !== undefined && { monthly_budget: amount }) });
  if (error) {
    console.error("setBudget", error);
    return fail(NETWORK_ERROR, 500);
  }
  revalidateTag(BUDGET_TAG, { expire: 0 });
  return ok(null);
}
