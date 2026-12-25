"use client";

import { useState } from "react";
import { toast } from "sonner";
import { SubmitButton } from "@/components/submit-button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useFormAction } from "@/hooks/use-form-action";
import { useVndDigits } from "@/hooks/use-vnd-digits";
import { formatVnd } from "@/lib/money";
import { saveBudgetAction } from "../actions";
import type { BudgetSettings, BudgetSource } from "../types";

export function BudgetForm({ settings, categoryTotal }: { settings: BudgetSettings; categoryTotal: number | null }) {
  const [source, setSource] = useState<BudgetSource>(settings.source);
  const { digits, display, suffix, set } = useVndDigits(settings.amount);
  const { error, pending, onSubmit } = useFormAction(saveBudgetAction, {
    onSaved: (fd) => toast.success(fd.get("source") === "amount" && !fd.get("budget") ? "Budget removed" : "Budget saved"),
  });

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <Field data-invalid={error ? true : undefined}>
          <FieldLabel id="budget-label" htmlFor="budget">
            Total budget a month
          </FieldLabel>
          <ToggleGroup
            type="single"
            variant="tile"
            size="icon-tile"
            value={source}
            onValueChange={(v) => v && setSource(v as BudgetSource)}
            aria-labelledby="budget-label"
            className="grid w-full grid-cols-2"
          >
            <ToggleGroupItem value="amount">Set amount</ToggleGroupItem>
            <ToggleGroupItem value="categories">Sum of categories</ToggleGroupItem>
          </ToggleGroup>
          <input type="hidden" name="source" value={source} />
          <input type="hidden" name="budget" value={digits} />
          {source === "amount" ? (
            <>
              <InputGroup className="animate-appear">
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
              <FieldDescription>Applies to every month. Leave empty for no budget.</FieldDescription>
            </>
          ) : (
            <>
              <p className="tnum flex h-10 animate-appear items-center justify-end pr-2.5 text-base">{categoryTotal === null ? "No budget" : formatVnd(categoryTotal)}</p>
              <FieldDescription>
                {categoryTotal === null
                  ? "No category has a budget yet. Tap a category below to give it one."
                  : "Follows your category budgets. Change one and the total changes too."}
              </FieldDescription>
            </>
          )}
          {error && <FieldError>{error}</FieldError>}
        </Field>
        <Field orientation="horizontal" className="justify-end">
          <SubmitButton pending={pending}>Save budget</SubmitButton>
        </Field>
      </FieldGroup>
    </form>
  );
}
