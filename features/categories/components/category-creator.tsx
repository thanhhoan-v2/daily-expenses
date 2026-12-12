"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { createCategoryInline } from "../actions";
import { DEFAULT_ICON, type IconKey } from "../icons";
import type { Category } from "../types";
import { IconPicker } from "./icon-picker";

/**
 * Inline "new category" panel inside the expense form. It is not a <form> (forms can't nest),
 * so Enter in the name field creates the category instead of submitting the expense.
 */
export function CategoryCreator({ onCreated, onCancel }: { onCreated: (c: Category) => void; onCancel?: () => void }) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState<IconKey>(DEFAULT_ICON);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const create = () =>
    startTransition(async () => {
      const res = await createCategoryInline(name, icon);
      if (res.error !== null) return setError(res.error);
      setError(null);
      setName("");
      setIcon(DEFAULT_ICON);
      onCreated(res.category);
    });

  return (
    <FieldGroup className="rounded-xl border bg-card p-4">
      <Field data-invalid={error ? true : undefined}>
        <FieldLabel htmlFor="new-category-name">New category</FieldLabel>
        <Input
          id="new-category-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              create();
            }
          }}
          maxLength={40}
          placeholder="e.g. Food"
          autoComplete="off"
          enterKeyHint="done"
          aria-invalid={error ? true : undefined}
        />
        {error && <FieldError>{error}</FieldError>}
      </Field>
      <IconPicker value={icon} onChange={setIcon} />
      <Field orientation="horizontal" className="justify-end">
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="button" onClick={create} disabled={pending}>
          {pending && <Spinner data-icon="inline-start" />}
          Add category
        </Button>
      </Field>
    </FieldGroup>
  );
}
