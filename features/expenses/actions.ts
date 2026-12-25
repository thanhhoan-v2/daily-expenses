"use server";

import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { monthOf, parseMonth, todayIn } from "@/lib/dates";
import { appTimeZone } from "@/lib/db";
import { field } from "@/lib/form-data";
import type { FormState } from "@/lib/result";
import type { RawMonthEdit } from "./input";
import { createExpense, deleteExpense, saveMonthEdit, setSpendRanges, updateExpense } from "./service";

/** Create, or update when the form carries an id. Success goes back to that month. */
export async function saveExpenseAction(fd: FormData): Promise<FormState> {
  const id = field(fd, "id");
  const raw = { amount: field(fd, "amount"), categoryId: field(fd, "categoryId"), spentOn: field(fd, "spentOn"), note: field(fd, "note") };
  const res = id ? await updateExpense(id, raw) : await createExpense(raw, todayIn(appTimeZone()));
  if (!res.ok) return { error: res.error };
  revalidatePath("/");
  redirect(`/?m=${monthOf(res.data.spentOn)}`);
}

export async function deleteExpenseAction(id: string, month: string): Promise<FormState> {
  const res = await deleteExpense(id);
  if (!res.ok) return { error: res.error };
  revalidatePath("/");
  const m = parseMonth(month);
  redirect(m ? `/?m=${m}` : "/");
}

export async function saveMonthEditAction(edit: RawMonthEdit, month: string): Promise<FormState> {
  const res = await saveMonthEdit(edit, todayIn(appTimeZone()));
  if (!res.ok) return { error: res.error };
  revalidatePath("/");
  const m = parseMonth(month);
  redirect(m ? `/?m=${m}` : "/");
}

export async function saveSpendRangesAction(fd: FormData): Promise<FormState> {
  const colors = fd.getAll("color").map(String);
  const res = await setSpendRanges(fd.getAll("from").map((from, i) => ({ from: String(from), color: colors[i] ?? "" })));
  if (!res.ok) return { error: res.error };
  revalidatePath("/");
  refresh();
  return { error: null };
}
