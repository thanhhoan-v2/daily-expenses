"use server";

import { refresh, revalidatePath } from "next/cache";
import { field } from "@/lib/form-data";
import type { FormState, Result } from "@/lib/result";
import { changeBalance, setBudget } from "./service";

function finish(res: Result<null>): FormState {
  if (!res.ok) return { error: res.error };
  revalidatePath("/");
  refresh();
  return { error: null };
}

export async function saveBudgetAction(fd: FormData): Promise<FormState> {
  return finish(await setBudget(field(fd, "budget")));
}

export async function changeBalanceAction(fd: FormData): Promise<FormState> {
  return finish(await changeBalance({ kind: field(fd, "kind"), amount: field(fd, "amount"), shown: field(fd, "shown") }));
}
