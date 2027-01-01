import "server-only";
import { revalidateTag } from "next/cache";
import type { Ymd } from "@/lib/dates";
import { db } from "@/lib/db";
import { isUuid } from "@/lib/ids";
import { fail, NETWORK_ERROR, ok, type Result } from "@/lib/result";
import { EXPENSE_COLS, EXPENSES_TAG, SPEND_RANGES_TAG, toExpense } from "./data";
import { parseExpenseChange, parseMonthEdit, parseNewExpense, parseRestoredExpense, parseSpendRanges, type ExpenseInput, type RawExpense, type RawMonthEdit } from "./input";
import type { Expense } from "./types";

const GONE = "This expense no longer exists.";

const toRow = (e: Partial<ExpenseInput>) => ({
  ...(e.amount !== undefined && { amount: e.amount }),
  ...(e.categoryId !== undefined && { category_id: e.categoryId }),
  ...(e.spentOn !== undefined && { spent_on: e.spentOn }),
  ...(e.note !== undefined && { note: e.note }),
});

// Expire now (not stale-while-revalidate) so the next read shows the write, from the form or the API.
const changed = () => revalidateTag(EXPENSES_TAG, { expire: 0 });

function dbFail(where: string, error: { code?: string; message: string }) {
  console.error(where, error);
  return error.code === "23503" ? fail("That category no longer exists. Pick another.") : fail(NETWORK_ERROR, 500);
}

/** With an `id` (made in the browser) sending the same expense again saves it once. */
export async function createExpense(raw: RawExpense, today: Ymd, id?: string): Promise<Result<Expense>> {
  const input = parseNewExpense(raw, today);
  if (!input.ok) return input;
  if (id !== undefined && !isUuid(id)) return fail("Reload the page and try again.");
  const row = toRow(input.data);
  const write = id ? db().from("expenses").upsert({ id, ...row }) : db().from("expenses").insert(row);
  const { data, error } = await write.select(EXPENSE_COLS).single();
  if (error) return dbFail("createExpense", error);
  changed();
  return ok(toExpense(data));
}

export async function updateExpense(id: string, raw: RawExpense): Promise<Result<Expense>> {
  if (!isUuid(id)) return fail(GONE, 404);
  const change = parseExpenseChange(raw);
  if (!change.ok) return change;
  const { data, error } = await db().from("expenses").update(toRow(change.data)).eq("id", id).select(EXPENSE_COLS);
  if (error) return dbFail("updateExpense", error);
  if (data.length === 0) return fail(GONE, 404);
  changed();
  return ok(toExpense(data[0]));
}

export async function deleteExpense(id: string): Promise<Result<Expense>> {
  if (!isUuid(id)) return fail(GONE, 404);
  const { data, error } = await db().from("expenses").delete().eq("id", id).select(EXPENSE_COLS);
  if (error) return dbFail("deleteExpense", error);
  if (data.length === 0) return fail(GONE, 404);
  changed();
  return ok(toExpense(data[0]));
}

/** Undoes a delete. Leaves the expense alone if it is already back. */
export async function restoreExpense(raw: Expense): Promise<Result<null>> {
  const expense = parseRestoredExpense(raw);
  if (!expense.ok) return expense;
  const { id, createdAt, ...fields } = expense.data;
  const { error } = await db().from("expenses").upsert({ id, created_at: createdAt, ...toRow(fields) }, { ignoreDuplicates: true });
  if (error) return dbFail("restoreExpense", error);
  changed();
  return ok(null);
}

/** Saves before deleting: if the delete fails nothing is lost, and saving again finishes the job. */
export async function saveMonthEdit(raw: RawMonthEdit, today: Ymd): Promise<Result<null>> {
  const edit = parseMonthEdit(raw, today);
  if (!edit.ok) return edit;
  const { save, remove } = edit.data;
  if (save.length > 0) {
    const { error } = await db().from("expenses").upsert(save.map((e) => ({ id: e.id, ...toRow(e) })));
    if (error) return dbFail("saveMonthEdit save", error);
    changed();
  }
  if (remove.length > 0) {
    const { error } = await db().from("expenses").delete().in("id", remove);
    if (error) return dbFail("saveMonthEdit delete", error);
    changed();
  }
  return ok(null);
}

export async function setSpendRanges(raw: { from: string; color: string }[]): Promise<Result<null>> {
  const ranges = parseSpendRanges(raw);
  if (!ranges.ok) return ranges;
  const { error } = await db().from("settings").upsert({ id: 1, spend_ranges: ranges.data });
  if (error) return dbFail("setSpendRanges", error);
  revalidateTag(SPEND_RANGES_TAG, { expire: 0 });
  return ok(null);
}
