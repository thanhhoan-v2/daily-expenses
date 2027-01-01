"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Delete } from "lucide-react";
import { toast } from "sonner";
import { IntentLink } from "@/components/intent-link";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { CategoryIcon } from "@/features/categories/components/category-icon";
import type { Category } from "@/features/categories/types";
import { monthOf, type Ym, type Ymd } from "@/lib/dates";
import { formatVnd } from "@/lib/money";
import { settled } from "@/lib/settled";
import { addExpenseAction } from "../actions";
import { formUrl, KEYS } from "../keypad";
import { usePickedDay, useRegister } from "./register";

const ABOVE_KEYS = { style: { marginBottom: 296 } };

/** Type an amount, tap a category: saved, on the picked day or today. Its height is known to `HomeMain`. */
export function Keypad({ categories, month, today }: { categories: Category[]; month: Ym; today: Ymd }) {
  const { digits, press, clear, setAdding } = useRegister();
  const day = usePickedDay(month);
  const pad = useRef<HTMLDivElement>(null);
  const newId = useRef<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [saving, startSave] = useTransition();

  useEffect(() => {
    pad.current?.focus({ preventScroll: true });
    // Also runs when another screen opens over home.
    return () => {
      setAdding(false);
      clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || saving) return;
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("del");
      else if (e.key === "Escape") setAdding(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const save = (category: Category) => {
    const fd = new FormData();
    fd.set("amount", digits);
    fd.set("categoryId", category.id);
    if (day) fd.set("spentOn", day);
    // One id for every try of the same expense, so a save sent twice is stored once.
    fd.set("newId", (newId.current ??= crypto.randomUUID()));
    setSavingId(category.id);
    startSave(async () => {
      const { error } = await settled(addExpenseAction(fd));
      if (error) {
        toast.error(error, { ...ABOVE_KEYS, duration: 4000 });
        return;
      }
      newId.current = null;
      clear();
      if (!day && monthOf(today) !== month) toast.success(`${formatVnd(Number(digits))} saved to today`, ABOVE_KEYS);
    });
  };

  return (
    <div
      ref={pad}
      tabIndex={-1}
      role="group"
      aria-label="Add an expense"
      className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-md animate-rise bg-background px-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))] pt-2 outline-none"
    >
      <div className="flex justify-between">
        <Button asChild variant="ghost" className="-ml-1 px-2 has-[[data-pending]]:bg-muted">
          <IntentLink href={formUrl(digits, day)} transitionTypes={["sheet-open"]}>
            Note or date
          </IntentLink>
        </Button>
        <Button type="button" variant="ghost" className="-mr-1 px-2" onClick={() => setAdding(false)}>
          Done
        </Button>
      </div>
      <div className="grid h-61 grid-cols-[3fr_2fr] gap-1.5">
        <div className="grid grid-cols-3 grid-rows-4 gap-1.5">
          {KEYS.map((key) => (
            <Button key={key} type="button" variant="key" size="key" disabled={saving} aria-label={key === "del" ? "Delete a digit" : undefined} onClick={() => press(key)}>
              {key === "del" ? <Delete className="size-5" /> : key}
            </Button>
          ))}
        </div>
        <div role="group" aria-label="Save to a category" className="grid auto-rows-[minmax(2.75rem,1fr)] gap-1.5 overflow-y-auto scroll-fade scroll-fade-6">
          {categories.map((c) => (
            <Button key={c.id} type="button" size="department" data-saves disabled={!digits || saving} onClick={() => save(c)}>
              {saving && savingId === c.id ? <Spinner className="size-[18px]" /> : <CategoryIcon icon={c.icon} />}
              <span className="min-w-0 truncate">{c.name}</span>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
