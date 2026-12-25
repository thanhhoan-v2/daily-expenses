import "server-only";
import { createHash } from "node:crypto";
import { getBalance, getBudget } from "@/features/budget/data";
import { getCategories } from "@/features/categories/data";
import type { Ym } from "@/lib/dates";
import { getToday } from "@/lib/today";
import { getLastMonth, getMonthExpenses, getSpendRanges } from "./data";

/** Changes whenever anything the month screen shows changes. The open app compares it to know when to reload. */
export async function getMonthVersion(month: Ym): Promise<string> {
  const shown = await Promise.all([getMonthExpenses(month), getCategories(), getBudget(), getBalance(), getSpendRanges(), getLastMonth(await getToday())]);
  return createHash("sha256").update(JSON.stringify(shown)).digest("hex").slice(0, 16);
}
