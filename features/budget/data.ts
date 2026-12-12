import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

/** Cache tag on the budget read; `service.ts` expires it on each write. */
export const BUDGET_TAG = "budget";

export async function getBudget(): Promise<number | null> {
  "use cache";
  cacheTag(BUDGET_TAG);
  cacheLife("hours");
  const { data, error } = await db().from("settings").select("monthly_budget").eq("id", 1).maybeSingle();
  if (error) throw new Error(`Load budget: ${error.message}`);
  const v = (data as { monthly_budget: unknown } | null)?.monthly_budget;
  return typeof v === "number" && v > 0 ? v : null;
}
