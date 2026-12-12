"use server";

import { refresh, revalidatePath } from "next/cache";
import { field } from "@/lib/form-data";
import { archiveCategory, createCategory, updateCategory } from "./service";
import type { Category } from "./types";

export type CategoryFormState = { error: string | null; savedAt?: number };

function done() {
  revalidatePath("/");
  refresh();
}

/** Inline creation from the expense form; returns the category so the form can select it. */
export async function createCategoryInline(
  name: string,
  icon: string,
): Promise<{ error: string; category?: undefined } | { error: null; category: Category }> {
  const res = await createCategory({ name, icon });
  if (!res.ok) return { error: res.error };
  done();
  return { error: null, category: res.data };
}

export async function addCategoryAction(_prev: CategoryFormState, fd: FormData): Promise<CategoryFormState> {
  const res = await createCategory({ name: field(fd, "name"), icon: field(fd, "icon") });
  if (!res.ok) return { error: res.error };
  done();
  return { error: null, savedAt: Date.now() };
}

export async function updateCategoryAction(_prev: CategoryFormState, fd: FormData): Promise<CategoryFormState> {
  const res = await updateCategory(field(fd, "id"), { name: field(fd, "name"), icon: field(fd, "icon") });
  if (!res.ok) return { error: res.error };
  done();
  return { error: null, savedAt: Date.now() };
}

export async function archiveCategoryAction(id: string): Promise<CategoryFormState> {
  const res = await archiveCategory(id);
  if (!res.ok) return { error: res.error };
  done();
  return { error: null, savedAt: Date.now() };
}
