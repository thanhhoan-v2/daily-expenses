import "server-only";
import { db } from "@/lib/db";

export async function getBudget(): Promise<number | null> {
  const { data, error } = await db().from("settings").select("monthly_budget").eq("id", 1).maybeSingle();
  if (error) throw new Error(`Load budget: ${error.message}`);
  const v = (data as { monthly_budget: unknown } | null)?.monthly_budget;
  return typeof v === "number" && v > 0 ? v : null;
}
