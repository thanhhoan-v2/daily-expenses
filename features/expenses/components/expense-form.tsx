"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { X } from "lucide-react";
import { ConfirmButton } from "@/components/confirm-button";
import { PageHeader } from "@/components/page-header";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { CategoryPicker } from "@/features/categories/components/category-picker";
import type { Category } from "@/features/categories/types";
import type { Ymd } from "@/lib/dates";
import { deleteExpenseAction, saveExpenseAction, type ExpenseFormState } from "../actions";
import { AmountField } from "./amount-field";

export type ExpenseFormValues = { id?: string; amount: number | null; categoryId: string | null; spentOn: Ymd; note: string };

export function ExpenseForm({
  categories,
  initial,
  today,
  backHref,
}: {
  categories: Category[];
  initial: ExpenseFormValues;
  today: Ymd;
  backHref: string;
}) {
  const [state, save, saving] = useActionState<ExpenseFormState, FormData>(saveExpenseAction, { error: null });
  const [pending, startTransition] = useTransition();
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState(initial.categoryId);
  const error = state.error ?? deleteError;
  const busy = saving || pending;

  return (
    <form
      // Submitting through a transition (not the action prop) keeps the fields filled when the server returns an error.
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => save(fd));
      }}
      className="flex min-h-dvh flex-col"
    >
      <PageHeader
        title={initial.id ? "Edit expense" : "New expense"}
        leading={
          <Button asChild variant="ghost" size="icon-lg">
            <Link href={backHref} aria-label="Close">
              <X />
            </Link>
          </Button>
        }
      />

      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <AmountField initial={initial.amount} autoFocus={!initial.id} />

      <FieldGroup className="px-4">
        <CategoryPicker name="categoryId" categories={categories} value={categoryId} onChange={setCategoryId} />
        <Field>
          <FieldLabel htmlFor="spentOn">Date</FieldLabel>
          <Input id="spentOn" type="date" name="spentOn" defaultValue={initial.spentOn} max={today} required />
        </Field>
        <Field>
          <FieldLabel htmlFor="note">Note</FieldLabel>
          <Input
            id="note"
            name="note"
            defaultValue={initial.note}
            maxLength={200}
            placeholder="Optional"
            autoComplete="off"
            enterKeyHint="done"
          />
        </Field>
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {initial.id && (
          <Field orientation="horizontal" className="justify-center">
            <ConfirmButton
              label="Delete expense"
              confirmLabel="Tap again to delete"
              disabled={busy}
              onConfirm={() =>
                startTransition(async () => {
                  // Success redirects; only a failure comes back.
                  const res = await deleteExpenseAction(initial.id!, initial.spentOn.slice(0, 7));
                  setDeleteError(res.error);
                })
              }
            />
          </Field>
        )}
      </FieldGroup>

      <div className="sticky bottom-0 mt-auto bg-background px-4 pb-[calc(12px+env(safe-area-inset-bottom,0px))] pt-4">
        <Button type="submit" size="lg" disabled={busy} className="w-full">
          {saving && <Spinner data-icon="inline-start" />}
          {initial.id ? "Save changes" : "Save expense"}
        </Button>
      </div>
    </form>
  );
}
