"use client";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { useVndDigits } from "@/hooks/use-vnd-digits";
import type { IconKey } from "../icons";
import { IconPicker } from "./icon-picker";

export function CategoryFields({
  idPrefix,
  name,
  icon,
  budget,
  onIconChange,
  error,
}: {
  idPrefix: string;
  name: string;
  icon: IconKey;
  budget: number | null;
  onIconChange: (i: IconKey) => void;
  error: string | null;
}) {
  const { digits, display, suffix, set } = useVndDigits(budget);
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
      <Field>
        <FieldLabel htmlFor={`${idPrefix}-budget`}>Monthly budget</FieldLabel>
        <InputGroup>
          <InputGroupInput
            id={`${idPrefix}-budget`}
            inputMode="numeric"
            autoComplete="off"
            enterKeyHint="done"
            placeholder="No budget"
            value={display}
            onChange={(e) => set(e.target.value)}
            className="tnum text-right"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupText>{suffix}</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        <input type="hidden" name="budget" value={digits} />
      </Field>
      <IconPicker name="icon" value={icon} onChange={onIconChange} />
    </>
  );
}
