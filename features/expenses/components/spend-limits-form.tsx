"use client";

import { toast } from "sonner";
import { SubmitButton } from "@/components/submit-button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { useFormAction } from "@/hooks/use-form-action";
import { useVndDigits } from "@/hooks/use-vnd-digits";
import { formatDigits } from "@/lib/money";
import { cn } from "@/lib/utils";
import { saveSpendLimitsAction } from "../actions";
import { DEFAULT_SPEND_LIMITS, type SpendLimits } from "../summary";
import { SPEND_TEXT } from "./spend-colors";

export function SpendLimitsForm({ limits }: { limits: SpendLimits | null }) {
  const { error, pending, onSubmit } = useFormAction(saveSpendLimitsAction, { onSaved: () => toast.success("Day colors saved") });

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup className="gap-3">
        <LimitField name="medium" label="Green below" color={SPEND_TEXT.low} value={limits?.[0]} fallback={DEFAULT_SPEND_LIMITS[0]} invalid={!!error} />
        <LimitField name="high" label="Blue below" color={SPEND_TEXT.medium} value={limits?.[1]} fallback={DEFAULT_SPEND_LIMITS[1]} invalid={!!error} />
        <LimitField name="top" label="Orange below" color={SPEND_TEXT.high} value={limits?.[2]} fallback={DEFAULT_SPEND_LIMITS[2]} invalid={!!error} />
        <FieldDescription>
          Colors each day&apos;s total. Days at or above the last amount are <span className={cn("font-medium", SPEND_TEXT.top)}>red</span>. Leave all
          three empty for the defaults.
        </FieldDescription>
        {error && <FieldError className="animate-appear">{error}</FieldError>}
        <Field orientation="horizontal" className="justify-end">
          <SubmitButton pending={pending}>Save day colors</SubmitButton>
        </Field>
      </FieldGroup>
    </form>
  );
}

function LimitField({
  name,
  label,
  color,
  value,
  fallback,
  invalid,
}: {
  name: string;
  label: string;
  color: string;
  value: number | undefined;
  fallback: number;
  invalid: boolean;
}) {
  const { digits, display, set } = useVndDigits(value ?? null);
  const id = `limit-${name}`;
  return (
    <div className="grid grid-cols-[8rem_1fr] items-center gap-2">
      <FieldLabel htmlFor={id} className={color}>
        {label}
      </FieldLabel>
      <InputGroup>
        <InputGroupInput
          id={id}
          inputMode="numeric"
          autoComplete="off"
          enterKeyHint="done"
          placeholder={formatDigits(fallback)}
          value={display}
          onChange={(e) => set(e.target.value)}
          aria-invalid={invalid ? true : undefined}
          className="tnum text-right"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupText>.000 ₫</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <input type="hidden" name={name} value={digits} />
    </div>
  );
}
