"use server";

import { refresh, revalidatePath } from "next/cache";
import { field } from "@/lib/form-data";
import type { FormState } from "@/lib/result";
import { setBudget } from "./service";

export async function saveBudgetAction(fd: FormData): Promise<FormState> {
  const res = await setBudget({ source: field(fd, "source"), amount: field(fd, "budget") });
  if (!res.ok) return { error: res.error };
  revalidatePath("/");
  refresh();
  return { error: null };
}
