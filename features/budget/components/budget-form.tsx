"use client";

import { toast } from "sonner";
import { SubmitButton } from "@/components/submit-button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { useFormAction } from "@/hooks/use-form-action";
import { useVndDigits } from "@/hooks/use-vnd-digits";
import { saveBudgetAction } from "../actions";

export function BudgetForm({ budget }: { budget: number | null }) {
  const { digits, display, suffix, set } = useVndDigits(budget);
  const { error, pending, onSubmit } = useFormAction(saveBudgetAction, {
    onSaved: (fd) => toast.success(fd.get("budget") ? "Budget saved" : "Budget removed"),
  });

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <Field data-invalid={error ? true : undefined}>
          <FieldLabel htmlFor="budget">Monthly budget</FieldLabel>
          <InputGroup>
            <InputGroupInput
              id="budget"
              inputMode="numeric"
              autoComplete="off"
              enterKeyHint="done"
              placeholder="No budget"
              value={display}
              onChange={(e) => set(e.target.value)}
              aria-invalid={error ? true : undefined}
              className="tnum text-right"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupText>{suffix}</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
          <input type="hidden" name="budget" value={digits} />
          <FieldDescription>Applies to every month. Leave empty for no budget.</FieldDescription>
          {error && <FieldError>{error}</FieldError>}
        </Field>
        <Field orientation="horizontal" className="justify-end">
          <SubmitButton pending={pending}>Save budget</SubmitButton>
        </Field>
      </FieldGroup>
    </form>
  );
}
