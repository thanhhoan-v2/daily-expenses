"use server";

import { refresh, revalidatePath } from "next/cache";
import { field } from "@/lib/form-data";
import type { FormState } from "@/lib/result";
import { archiveCategory, createCategory, setDefaultCategory, updateCategory } from "./service";
import type { Category } from "./types";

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

export async function addCategoryAction(fd: FormData): Promise<FormState> {
  const res = await createCategory({ name: field(fd, "name"), icon: field(fd, "icon"), budget: field(fd, "budget") });
  if (!res.ok) return { error: res.error };
  done();
  return { error: null };
}

export async function updateCategoryAction(fd: FormData): Promise<FormState> {
  const res = await updateCategory(field(fd, "id"), {
    name: field(fd, "name"),
    icon: field(fd, "icon"),
    budget: field(fd, "budget"),
  });
  if (!res.ok) return { error: res.error };
  done();
  return { error: null };
}

export async function archiveCategoryAction(id: string): Promise<FormState> {
  const res = await archiveCategory(id);
  if (!res.ok) return { error: res.error };
  done();
  return { error: null };
}

export async function setDefaultCategoryAction(id: string | null): Promise<FormState> {
  const res = await setDefaultCategory(id);
  if (!res.ok) return { error: res.error };
  done();
  return { error: null };
}
