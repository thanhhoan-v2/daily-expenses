import "server-only";
import { db } from "@/lib/db";
import { parseVnd } from "@/lib/money";
import { fail, NETWORK_ERROR, ok, type Result } from "@/lib/result";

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
  return ok(budget);
}
