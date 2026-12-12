import { fail, ok, type Result } from "@/lib/result";
import { DEFAULT_ICON, isIconKey, type IconKey } from "./icons";

export type CategoryInput = { name: string; icon: IconKey };

type Raw = { name?: string | null; icon?: string | null };

/** Validates a new category. A missing icon falls back to the default. */
export function parseNewCategory(raw: Raw): Result<CategoryInput> {
  const name = parseName(raw.name ?? "");
  if (!name.ok) return name;
  const icon = raw.icon == null || raw.icon === "" ? DEFAULT_ICON : raw.icon;
  if (!isIconKey(icon)) return fail("Pick an icon from the list.");
  return ok({ name: name.data, icon });
}

/** Validates a change: only the fields present (not null/undefined) are applied. */
export function parseCategoryChange(raw: Raw): Result<Partial<CategoryInput>> {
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
  if (Object.keys(out).length === 0) return fail("Nothing to change: give a new name or icon.");
  return ok(out);
}

function parseName(raw: string): Result<string> {
  const name = raw.normalize("NFC").trim();
  if (name.length < 1 || name.length > 40) return fail("Name it with 1 to 40 characters.");
  return ok(name);
}

/** Matching key for names: case- and accent-form-insensitive ("cà phê" = "Cà Phê"). */
export const nameKey = (name: string) => name.normalize("NFC").trim().toLocaleLowerCase("vi");
