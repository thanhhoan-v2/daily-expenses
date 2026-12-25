"use client";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { IconKey } from "../icons";
import { IconPicker } from "./icon-picker";

export function CategoryFields({
  idPrefix,
  name,
  icon,
  onIconChange,
  error,
}: {
  idPrefix: string;
  name: string;
  icon: IconKey;
  onIconChange: (i: IconKey) => void;
  error: string | null;
}) {
  return (
    <>
      <Field data-invalid={error ? true : undefined}>
        <FieldLabel htmlFor={`${idPrefix}-name`}>Name</FieldLabel>
        <Input
          id={`${idPrefix}-name`}
          name="name"
          defaultValue={name}
          required
          maxLength={40}
          autoComplete="off"
          enterKeyHint="done"
          aria-invalid={error ? true : undefined}
        />
        {error && <FieldError>{error}</FieldError>}
      </Field>
      <IconPicker name="icon" value={icon} onChange={onIconChange} />
    </>
  );
}
