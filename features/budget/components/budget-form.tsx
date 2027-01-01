"use client";

import { toast } from "sonner";
import { SubmitButton } from "@/components/submit-button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { useFormAction } from "@/hooks/use-form-action";
import { useVndDigits } from "@/hooks/use-vnd-digits";
import { saveBudgetAction } from "../actions";
import { MoneyInput } from "./money-input";

export function BudgetForm({ budget }: { budget: number | null }) {
  const { digits, display, suffix, set } = useVndDigits(budget);
  const { error, pending, onSubmit } = useFormAction(saveBudgetAction, {
    onSaved: (fd) => toast.success(fd.get("budget") ? "Budget saved" : "Budget removed"),
  });

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <Field data-invalid={error ? true : undefined}>
          <FieldLabel htmlFor="budget" className="text-base font-semibold">Monthly budget</FieldLabel>
          <input type="hidden" name="budget" value={digits} />
          <MoneyInput id="budget" placeholder="No budget" display={display} suffix={suffix} onType={set} invalid={error !== null} />
          <FieldDescription>The most to spend in a month. It starts over each month. Leave empty for no budget.</FieldDescription>
          {error && <FieldError>{error}</FieldError>}
        </Field>
        <Field orientation="horizontal" className="justify-end">
          <SubmitButton pending={pending}>Save budget</SubmitButton>
        </Field>
      </FieldGroup>
    </form>
  );
}
