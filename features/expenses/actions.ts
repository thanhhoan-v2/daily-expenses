"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { monthOf, parseMonth, todayIn } from "@/lib/dates";
import { appTimeZone } from "@/lib/db";
import { field } from "@/lib/form-data";
import { createExpense, deleteExpense, updateExpense } from "./service";

export type ExpenseFormState = { error: string | null };

/** Create, or update when the form carries an id. Success goes back to that month. */
export async function saveExpenseAction(_prev: ExpenseFormState, fd: FormData): Promise<ExpenseFormState> {
  const id = field(fd, "id");
  const raw = { amount: field(fd, "amount"), categoryId: field(fd, "categoryId"), spentOn: field(fd, "spentOn"), note: field(fd, "note") };
  const res = id ? await updateExpense(id, raw) : await createExpense(raw, todayIn(appTimeZone()));
  if (!res.ok) return { error: res.error };
  revalidatePath("/");
  redirect(`/?m=${monthOf(res.data.spentOn)}`);
}

export async function deleteExpenseAction(id: string, month: string): Promise<ExpenseFormState> {
  const res = await deleteExpense(id);
  if (!res.ok) return { error: res.error };
  revalidatePath("/");
  const m = parseMonth(month);
  redirect(m ? `/?m=${m}` : "/");
}
