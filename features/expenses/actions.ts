"use server";

import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { monthOf, parseMonth, todayIn, type Ym } from "@/lib/dates";
import { appTimeZone } from "@/lib/db";
import { field } from "@/lib/form-data";
import type { FormState } from "@/lib/result";
import type { RawMonthEdit } from "./input";
import { monthUrl } from "./month-url";
import type { Expense } from "./types";
import { createExpense, deleteExpense, restoreExpense, saveMonthEdit, setSpendRanges, updateExpense } from "./service";

// This month goes to the plain "/", the address home already has, so leaving a form does not download it under a second one.
function backTo(month: Ym | null): never {
  const thisMonth = monthOf(todayIn(appTimeZone()));
  redirect(monthUrl(month ?? thisMonth, thisMonth));
}

const rawExpense = (fd: FormData) => ({ amount: field(fd, "amount"), categoryId: field(fd, "categoryId"), spentOn: field(fd, "spentOn"), note: field(fd, "note") });

export async function addExpenseAction(fd: FormData): Promise<FormState> {
  const res = await createExpense(rawExpense(fd), todayIn(appTimeZone()), field(fd, "newId") || undefined);
  if (!res.ok) return { error: res.error };
  revalidatePath("/");
  refresh();
  return { error: null };
}

/** Create, or update when the form carries an id. Success goes back to that month. */
export async function saveExpenseAction(fd: FormData): Promise<FormState> {
  const id = field(fd, "id");
  const raw = rawExpense(fd);
  const res = id ? await updateExpense(id, raw) : await createExpense(raw, todayIn(appTimeZone()), field(fd, "newId") || undefined);
  if (!res.ok) return { error: res.error };
  revalidatePath("/");
  backTo(monthOf(res.data.spentOn));
}

export async function deleteExpenseAction(id: string, month: string): Promise<FormState> {
  const res = await deleteExpense(id);
  if (!res.ok) return { error: res.error };
  revalidatePath("/");
  backTo(parseMonth(month));
}

export async function restoreExpenseAction(expense: Expense): Promise<FormState> {
  const res = await restoreExpense(expense);
  if (!res.ok) return { error: res.error };
  revalidatePath("/");
  refresh();
  return { error: null };
}

export async function saveMonthEditAction(edit: RawMonthEdit, month: string): Promise<FormState> {
  const res = await saveMonthEdit(edit, todayIn(appTimeZone()));
  if (!res.ok) return { error: res.error };
  revalidatePath("/");
  backTo(parseMonth(month));
}

export async function saveSpendRangesAction(fd: FormData): Promise<FormState> {
  const colors = fd.getAll("color").map(String);
  const res = await setSpendRanges(fd.getAll("from").map((from, i) => ({ from: String(from), color: colors[i] ?? "" })));
  if (!res.ok) return { error: res.error };
  revalidatePath("/");
  refresh();
  return { error: null };
}
