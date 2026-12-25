import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { monthOf, monthRange, parseMonth, type Ym, type Ymd } from "@/lib/dates";
import { db } from "@/lib/db";
import { isUuid } from "@/lib/ids";
import { getToday } from "@/lib/today";
import { parseSpendRanges } from "./input";
import { lastCategoryByNote, suggestNotes, type NoteSuggestions, type NoteUse } from "./suggestions";
import { DEFAULT_SPEND_RANGES, lastMonth, spentBy, type SpendRange } from "./summary";
import type { Expense } from "./types";

/** Cache tag on every expense read; `service.ts` expires it on each write. */
export const EXPENSES_TAG = "expenses";

export const EXPENSE_COLS = "id, amount, category_id, note, spent_on, created_at";

export function toExpense(r: Record<string, unknown>): Expense {
  if (
    typeof r.id !== "string" ||
    typeof r.amount !== "number" ||
    typeof r.category_id !== "string" ||
    typeof r.spent_on !== "string" ||
    typeof r.created_at !== "string" ||
    !(r.note === null || typeof r.note === "string")
  ) {
    throw new Error(`Unexpected expense row: ${JSON.stringify(r)}`);
  }
  return { id: r.id, amount: r.amount, categoryId: r.category_id, note: r.note, spentOn: r.spent_on, createdAt: r.created_at };
}

export async function getMonthExpenses(ym: Ym): Promise<Expense[]> {
  "use cache";
  cacheTag(EXPENSES_TAG);
  cacheLife("hours");
  const { start, end } = monthRange(ym);
  const { data, error } = await db()
    .from("expenses")
    .select(EXPENSE_COLS)
    .gte("spent_on", start)
    .lt("spent_on", end)
    .order("spent_on", { ascending: false })
    .order("created_at", { ascending: false })
    // Expenses saved together from the text editor share a created_at.
    .order("id");
  if (error) throw new Error(`Load expenses: ${error.message}`);
  return data.map(toExpense);
}

async function loadPlanned(today: Ymd): Promise<{ amount: number; spentOn: Ymd }[]> {
  const { data, error } = await db().from("expenses").select("amount, spent_on").gt("spent_on", today).order("spent_on", { ascending: false });
  if (error) throw new Error(`Load planned expenses: ${error.message}`);
  return data.map((r) => ({ amount: Number(r.amount), spentOn: String(r.spent_on) }));
}

export async function loadSpentBy(today: Ymd): Promise<number> {
  const [{ data, error }, planned] = await Promise.all([db().from("expense_total").select("total").single(), loadPlanned(today)]);
  if (error) throw new Error(`Load total spent: ${error.message}`);
  const total = (data as { total: unknown }).total;
  if (typeof total !== "number") throw new Error(`Unexpected total spent: ${JSON.stringify(data)}`);
  return spentBy(today, total, planned);
}

export async function getSpentBy(today: Ymd): Promise<number> {
  "use cache";
  cacheTag(EXPENSES_TAG);
  cacheLife("hours");
  return loadSpentBy(today);
}

export async function getPlanned(today: Ymd): Promise<{ amount: number; spentOn: Ymd }[]> {
  "use cache";
  cacheTag(EXPENSES_TAG);
  cacheLife("hours");
  return loadPlanned(today);
}

export const getLastMonth = async (today: Ymd): Promise<Ym> => lastMonth(today, await getPlanned(today));

export async function getShownMonth(m: string | string[] | undefined): Promise<{ month: Ym; thisMonth: Ym; today: Ymd; canGoNext: boolean }> {
  const today = await getToday();
  const thisMonth = monthOf(today);
  const last = await getLastMonth(today);
  const requested = parseMonth(m);
  const month = requested && requested <= last ? requested : thisMonth;
  return { month, thisMonth, today, canGoNext: month < last };
}

export async function getExpense(id: string): Promise<Expense | null> {
  "use cache";
  cacheTag(EXPENSES_TAG);
  cacheLife("hours");
  if (!isUuid(id)) return null;
  const { data, error } = await db().from("expenses").select(EXPENSE_COLS).eq("id", id).maybeSingle();
  if (error) throw new Error(`Load expense: ${error.message}`);
  return data ? toExpense(data) : null;
}

/** The most recently logged expense (by when it was entered, not its date). */
export async function getLatestExpense(): Promise<Expense | null> {
  const { data, error } = await db().from("expenses").select(EXPENSE_COLS).order("created_at", { ascending: false }).limit(1);
  if (error) throw new Error(`Load latest expense: ${error.message}`);
  return data[0] ? toExpense(data[0]) : null;
}

/** The most recent 500 notes. */
async function getNoteUses(): Promise<NoteUse[]> {
  "use cache";
  cacheTag(EXPENSES_TAG);
  cacheLife("hours");
  const { data, error } = await db()
    .from("expenses")
    .select("category_id, note, created_at")
    .not("note", "is", null)
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(`Load note suggestions: ${error.message}`);
  return data.map((r) => ({ categoryId: String(r.category_id), note: String(r.note), createdAt: String(r.created_at) }));
}

export const getNoteSuggestions = async (): Promise<NoteSuggestions> => suggestNotes(await getNoteUses());

export const getCategoryByNote = async (): Promise<Map<string, string>> => lastCategoryByNote(await getNoteUses());

export const SPEND_RANGES_TAG = "spend-ranges";

export async function getSpendRanges(): Promise<SpendRange[]> {
  "use cache";
  cacheTag(SPEND_RANGES_TAG);
  cacheLife("hours");
  const { data, error } = await db().from("settings").select("spend_ranges").eq("id", 1).maybeSingle();
  if (error) throw new Error(`Load spend ranges: ${error.message}`);
  const saved = (data as { spend_ranges: unknown } | null)?.spend_ranges;
  if (saved == null) return DEFAULT_SPEND_RANGES;
  if (!Array.isArray(saved)) throw new Error(`Unexpected spend ranges: ${JSON.stringify(saved)}`);
  const ranges = parseSpendRanges(saved.map((r) => ({ from: String(r?.from), color: String(r?.color) })));
  if (!ranges.ok) throw new Error(`Unexpected spend ranges: ${JSON.stringify(saved)}`);
  return ranges.data;
}
