import { parseVnd } from "@/lib/money";
import { fail, ok, type Result } from "@/lib/result";
import { DEFAULT_ICON, isIconKey, type IconKey } from "./icons";

export type CategoryInput = { name: string; icon: IconKey; monthlyBudget?: number | null };

/** An empty budget means no budget; null or undefined means not given. */
export type RawCategory = { name?: string | null; icon?: string | null; budget?: string | null };

/** Validates a new category. A missing icon falls back to the default. */
export function parseNewCategory(raw: RawCategory): Result<CategoryInput> {
  const name = parseName(raw.name ?? "");
  if (!name.ok) return name;
  const icon = raw.icon == null || raw.icon === "" ? DEFAULT_ICON : raw.icon;
  if (!isIconKey(icon)) return fail("Pick an icon from the list.");
  if (raw.budget == null) return ok({ name: name.data, icon });
  const budget = parseBudget(raw.budget);
  if (!budget.ok) return budget;
  return ok({ name: name.data, icon, monthlyBudget: budget.data });
}

/** Validates a change: only the fields present (not null/undefined) are applied. */
export function parseCategoryChange(raw: RawCategory): Result<Partial<CategoryInput>> {
  const out: Partial<CategoryInput> = {};
  if (raw.name != null) {
    const name = parseName(raw.name);
    if (!name.ok) return name;
    out.name = name.data;
  }
  if (raw.icon != null) {
    if (!isIconKey(raw.icon)) return fail("Pick an icon from the list.");
    out.icon = raw.icon;
  }
  if (raw.budget != null) {
    const budget = parseBudget(raw.budget);
    if (!budget.ok) return budget;
    out.monthlyBudget = budget.data;
  }
  if (Object.keys(out).length === 0) return fail("Nothing to change: give a new name, icon or budget.");
  return ok(out);
}

function parseBudget(raw: string): Result<number | null> {
  if (raw.trim() === "") return ok(null);
  const budget = parseVnd(raw);
  return budget === null ? fail("Enter a budget above 0 ₫, or leave it empty for no budget.") : ok(budget);
}

function parseName(raw: string): Result<string> {
  const name = raw.normalize("NFC").trim();
  if (name.length < 1 || name.length > 40) return fail("Name it with 1 to 40 characters.");
  return ok(name);
}

/** Matching key for names: case- and accent-form-insensitive ("cà phê" = "Cà Phê"). */
export const nameKey = (name: string) => name.normalize("NFC").trim().toLocaleLowerCase("vi");
