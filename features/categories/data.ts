import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { isUuid } from "@/lib/ids";
import { isIconKey } from "./icons";
import { nameKey } from "./input";
import type { Category } from "./types";

export function toCategory(r: Record<string, unknown>): Category {
  if (typeof r.id !== "string" || typeof r.name !== "string" || typeof r.archived !== "boolean") {
    throw new Error(`Unexpected category row: ${JSON.stringify(r)}`);
  }
  return {
    id: r.id,
    name: r.name,
    icon: isIconKey(r.icon) ? r.icon : "circle",
    archived: r.archived,
    monthlyBudget: typeof r.monthly_budget === "number" ? r.monthly_budget : null,
  };
}

export const CATEGORY_COLS = "id, name, icon, archived, monthly_budget";

/** Cache tag on category reads; `service.ts` expires it on each write. */
export const CATEGORIES_TAG = "categories";

/** All categories, archived included, so old expenses keep their label. */
export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(CATEGORIES_TAG);
  cacheLife("hours");
  const { data, error } = await db().from("categories").select(CATEGORY_COLS).order("sort").order("created_at");
  if (error) throw new Error(`Load categories: ${error.message}`);
  return data.map(toCategory);
}

/** An active category by id or by name (case-insensitive). */
export async function findActiveCategory(ref: string): Promise<Category | null> {
  const active = (await getCategories()).filter((c) => !c.archived);
  if (isUuid(ref)) return active.find((c) => c.id === ref) ?? null;
  const key = nameKey(ref);
  return active.find((c) => nameKey(c.name) === key) ?? null;
}

/** May point at an archived category; the caller decides whether that counts. */
export async function getDefaultCategoryId(): Promise<string | null> {
  "use cache";
  cacheTag(CATEGORIES_TAG);
  cacheLife("hours");
  const { data, error } = await db().from("settings").select("default_category_id").eq("id", 1).maybeSingle();
  if (error) throw new Error(`Load default category: ${error.message}`);
  const id = (data as { default_category_id: unknown } | null)?.default_category_id;
  return isUuid(id) ? id : null;
}

export async function getDefaultCategory(): Promise<Category | null> {
  const [id, categories] = await Promise.all([getDefaultCategoryId(), getCategories()]);
  return categories.find((c) => c.id === id && !c.archived) ?? null;
}
