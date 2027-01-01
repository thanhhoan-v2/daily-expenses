"use client";

import Link from "next/link";
import { addTransitionType, useEffect, useRef, useState, useTransition } from "react";
import { X } from "lucide-react";
import { ConfirmButton } from "@/components/confirm-button";
import { PageHeader } from "@/components/page-header";
import { SubmitButton } from "@/components/submit-button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { CategoryPicker } from "@/features/categories/components/category-picker";
import type { Category } from "@/features/categories/types";
import { useFormAction } from "@/hooks/use-form-action";
import type { Ymd } from "@/lib/dates";
import { field } from "@/lib/form-data";
import { settled } from "@/lib/settled";
import { deleteExpenseAction, saveExpenseAction } from "../actions";
import { parseNewExpense } from "../input";
import type { NoteSuggestions } from "../suggestions";
import type { Expense } from "../types";
import { AmountField } from "./amount-field";
import { offerUndo } from "./offer-undo";

export type ExpenseFormValues = { id?: string; amount: number | null; categoryId: string | null; spentOn: Ymd; note: string };

export function ExpenseForm({
  categories,
  suggestions,
  initial,
  saved,
  backHref,
}: {
  categories: Category[];
  suggestions: NoteSuggestions;
  initial: ExpenseFormValues;
  saved?: Expense;
  backHref: string;
}) {
  const newId = useRef<string | null>(null);
  // A closed form is kept with what was typed. Its id must not be: saved again later it would overwrite the expense it made.
  useEffect(
    () => () => {
      newId.current = null;
    },
    [],
  );
  const { error: saveError, pending: saving, onSubmit } = useFormAction(saveExpenseAction, {
    move: "sheet-close",
    before: (fd) => {
      const raw = { amount: field(fd, "amount"), categoryId: field(fd, "categoryId"), spentOn: field(fd, "spentOn"), note: field(fd, "note") };
      const input = parseNewExpense(raw, initial.spentOn);
      if (!input.ok) return input.error;
      // One id for every try of the same expense, so a save sent twice is stored once.
      if (!initial.id) fd.set("newId", (newId.current ??= crypto.randomUUID()));
      return null;
    },
  });
  const [deleting, startDelete] = useTransition();
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState(initial.categoryId);
  const [note, setNote] = useState(initial.note);
  const typed = note.trim().toLocaleLowerCase("vi");
  const pastNotes = categoryId ? (suggestions[categoryId] ?? []) : [];
  const chips = pastNotes.filter((s) => s.toLocaleLowerCase("vi") !== typed);
  const error = saveError ?? deleteError;
  const busy = saving || deleting;

  return (
    <form onSubmit={onSubmit} className="flex min-h-dvh flex-col bg-card pt-safe">
      <div className="px-1">
        <PageHeader
          title={initial.id ? "Edit expense" : "New expense"}
          leading={
            <Button asChild variant="ghost" size="icon-lg">
              <Link href={backHref} transitionTypes={["sheet-close"]} aria-label="Close">
                <X />
              </Link>
            </Button>
          }
        />
      </div>

      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <AmountField initial={initial.amount} autoFocus={!initial.id} />

      <FieldGroup className="px-4">
        <Field>
          <FieldLabel htmlFor="note">Note</FieldLabel>
          <Input
            id="note"
            name="note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={200}
            placeholder="Optional"
            autoComplete="off"
            enterKeyHint="done"
          />
          {/* Always there, so picking a category does not push the tiles away from under the finger. */}
          {Object.keys(suggestions).length > 0 && (
            <div>
              <div role="group" aria-label="Suggested notes" className="-mx-4 flex h-11 items-center gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
                {pastNotes.length === 0 && (
                  <p className="text-sm text-muted-foreground">{categoryId ? "No past notes in this category yet" : "Pick a category to see past notes"}</p>
                )}
                {chips.map((s, i) => (
                  <Button
                    key={s}
                    type="button"
                    variant="outline"
                    onClick={() => setNote(s)}
                    style={{ animationDelay: `${i * 35}ms` }}
                    className="max-w-64 animate-appear px-3 font-normal"
                  >
                    <span className="truncate">{s}</span>
                  </Button>
                ))}
              </div>
            </div>
          )}
        </Field>
        <CategoryPicker name="categoryId" categories={categories} value={categoryId} onChange={setCategoryId} />
        <Field>
          <FieldLabel htmlFor="spentOn">Date</FieldLabel>
          <Input id="spentOn" type="date" name="spentOn" defaultValue={initial.spentOn} required />
        </Field>
        {saved && (
          <Field orientation="horizontal" className="justify-center">
            <ConfirmButton
              label="Delete expense"
              confirmLabel="Tap again to delete"
              disabled={busy}
              onConfirm={() =>
                startDelete(async () => {
                  addTransitionType("sheet-close");
                  try {
                    const res = await settled(deleteExpenseAction(saved.id, saved.spentOn.slice(0, 7)));
                    setDeleteError(res.error);
                  } catch (redirect) {
                    // Only a delete that worked throws: its redirect, which Next.js must still see.
                    offerUndo(saved);
                    throw redirect;
                  }
                })
              }
            />
          </Field>
        )}
      </FieldGroup>

      <div className="sticky bottom-0 mt-auto bg-card px-4 pb-[calc(12px+env(safe-area-inset-bottom,0px))] pt-4">
        {error && (
          <Alert variant="destructive" className="mb-3 animate-appear border-destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <SubmitButton size="lg" pending={saving} disabled={busy} className="w-full">
          {initial.id ? "Save changes" : "Save expense"}
        </SubmitButton>
      </div>
    </form>
  );
}
