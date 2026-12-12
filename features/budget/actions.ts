"use server";

import { refresh, revalidatePath } from "next/cache";
import { field } from "@/lib/form-data";
import { setBudget } from "./service";

export type BudgetFormState = { error: string | null; savedAt?: number };

export async function saveBudgetAction(_prev: BudgetFormState, fd: FormData): Promise<BudgetFormState> {
  const res = await setBudget(field(fd, "budget"));
  if (!res.ok) return { error: res.error };
  revalidatePath("/");
  refresh();
  return { error: null, savedAt: Date.now() };
}
