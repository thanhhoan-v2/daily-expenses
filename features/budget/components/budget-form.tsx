"use client";

import { useActionState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { useVndDigits } from "@/hooks/use-vnd-digits";
import { saveBudgetAction, type BudgetFormState } from "../actions";

export function BudgetForm({ budget }: { budget: number | null }) {
  const { digits, display, set } = useVndDigits(budget);
  const [state, run, pending] = useActionState(async (prev: BudgetFormState, fd: FormData) => {
    const next = await saveBudgetAction(prev, fd);
    if (!next.error) toast.success(fd.get("budget") ? "Budget saved" : "Budget removed");
    return next;
  }, { error: null });
  const [, startTransition] = useTransition();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => run(fd));
      }}
      className="mx-4 rounded-xl border bg-card p-4"
    >
      <FieldGroup>
        <Field data-invalid={state.error ? true : undefined}>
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
              aria-invalid={state.error ? true : undefined}
              className="tnum"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupText>₫</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
          <input type="hidden" name="budget" value={digits} />
          <FieldDescription>Applies to every month. Leave empty for no budget.</FieldDescription>
          {state.error && <FieldError>{state.error}</FieldError>}
        </Field>
        <Field orientation="horizontal" className="justify-end">
          <Button type="submit" disabled={pending}>
            {pending && <Spinner data-icon="inline-start" />}
            Save budget
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
