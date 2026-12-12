import "server-only";
import { revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import { parseVnd } from "@/lib/money";
import { fail, NETWORK_ERROR, ok, type Result } from "@/lib/result";
import { BUDGET_TAG } from "./data";

/** Sets the monthly budget; an empty value removes it. */
export async function setBudget(raw: string): Promise<Result<number | null>> {
  const trimmed = raw.trim();
  const budget = trimmed === "" ? null : parseVnd(trimmed);
  if (trimmed !== "" && budget === null) return fail("Enter a budget above 0 ₫, or leave it empty for no budget.");
  const { error } = await db().from("settings").upsert({ id: 1, monthly_budget: budget });
  if (error) {
    console.error("setBudget", error);
    return fail(NETWORK_ERROR, 500);
  }
  revalidateTag(BUDGET_TAG, { expire: 0 });
  return ok(budget);
}
