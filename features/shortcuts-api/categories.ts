import "server-only";
import { revalidatePath } from "next/cache";
import { connection } from "next/server";
import { findActiveCategory, getCategories, getDefaultCategory } from "@/features/categories/data";
import { archiveCategory, createCategory, updateCategory } from "@/features/categories/service";
import { fail } from "@/lib/result";
import { failJson, json } from "./http";
import { defaultChoice } from "./default-choice";
import { categoryJson } from "./serialize";

/** GET /api/categories */
export async function listCategories(): Promise<Response> {
  await connection();
  const active = (await getCategories()).filter((c) => !c.archived);
  const names = active.map((c) => c.name);
  const standard = await getDefaultCategory();
  return json({
    ok: true,
    categories: active.map(categoryJson),
    names,
    default: standard?.name ?? null,
    // For "Choose from List": the first item can be sent back as it is.
    choices: standard ? [defaultChoice(standard.name), ...names.filter((n) => n !== standard.name)] : names,
  });
}

/** GET /api/categories/{add|update|delete}?... `category` picks an existing one by name or id. */
export async function categoryAction(action: string, request: Request): Promise<Response> {
  const q = new URL(request.url).searchParams;

  if (action === "add") {
    const res = await createCategory({ name: q.get("name"), icon: q.get("icon") });
    if (!res.ok) return failJson(res);
    revalidatePath("/");
    return json({ ok: true, message: `Added category ${res.data.name}`, category: categoryJson(res.data) }, 201);
  }

  if (action !== "update" && action !== "delete") {
    return failJson(fail(`Unknown action "${action}". Use add, update or delete.`, 404));
  }
  const ref = q.get("category");
  if (!ref) return failJson(fail("Add category=<name> to the URL."));
  const target = await findActiveCategory(ref);
  if (!target) return failJson(fail(`No category called "${ref}".`, 404));

  const res = action === "update" ? await updateCategory(target.id, { name: q.get("name"), icon: q.get("icon") }) : await archiveCategory(target.id);
  if (!res.ok) return failJson(res);
  revalidatePath("/");
  const message = action === "update" ? `Saved category ${res.data.name}` : `Removed category ${res.data.name}`;
  return json({ ok: true, message, category: categoryJson(res.data) });
}
