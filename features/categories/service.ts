import "server-only";
import { revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import { isUuid } from "@/lib/ids";
import { fail, NETWORK_ERROR, ok, type Result } from "@/lib/result";
import { CATEGORIES_TAG, CATEGORY_COLS, findActiveCategory, toCategory } from "./data";
import { parseCategoryChange, parseNewCategory, type CategoryInput, type RawCategory } from "./input";
import type { Category } from "./types";

const DUPLICATE = "A category with that name already exists.";

const toRow = ({ monthlyBudget, ...rest }: Partial<CategoryInput>) => ({
  ...rest,
  ...(monthlyBudget !== undefined && { monthly_budget: monthlyBudget }),
});

const changed = () => revalidateTag(CATEGORIES_TAG, { expire: 0 });

function dbFail(where: string, error: { code?: string; message: string }) {
  console.error(where, error);
  return error.code === "23505" ? fail(DUPLICATE, 409) : fail(NETWORK_ERROR, 500);
}

export async function createCategory(raw: RawCategory): Promise<Result<Category>> {
  const input = parseNewCategory(raw);
  if (!input.ok) return input;
  const { data, error } = await db().from("categories").insert(toRow(input.data)).select(CATEGORY_COLS).single();
  if (error) return dbFail("createCategory", error);
  changed();
  return ok(toCategory(data));
}

export async function updateCategory(
  id: string,
  raw: RawCategory,
): Promise<Result<Category>> {
  if (!isUuid(id)) return fail("This category no longer exists.", 404);
  const change = parseCategoryChange(raw);
  if (!change.ok) return change;
  const { data, error } = await db().from("categories").update(toRow(change.data)).eq("id", id).select(CATEGORY_COLS);
  if (error) return dbFail("updateCategory", error);
  if (data.length === 0) return fail("This category no longer exists.", 404);
  changed();
  return ok(toCategory(data[0]));
}

/** Archive rather than delete, so past expenses keep their category. */
export async function archiveCategory(id: string): Promise<Result<Category>> {
  if (!isUuid(id)) return fail("This category no longer exists.", 404);
  const { data, error } = await db().from("categories").update({ archived: true }).eq("id", id).select(CATEGORY_COLS);
  if (error) return dbFail("archiveCategory", error);
  if (data.length === 0) return fail("This category no longer exists.", 404);
  changed();
  return ok(toCategory(data[0]));
}

export async function setDefaultCategory(id: string | null): Promise<Result<null>> {
  if (id !== null && !(isUuid(id) && (await findActiveCategory(id)))) return fail("This category no longer exists.", 404);
  const { error } = await db().from("settings").upsert({ id: 1, default_category_id: id });
  if (error) return dbFail("setDefaultCategory", error);
  changed();
  return ok(null);
}
