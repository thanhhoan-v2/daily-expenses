"use client";

import { useState } from "react";
import { toast } from "sonner";
import { SubmitButton } from "@/components/submit-button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useFormAction } from "@/hooks/use-form-action";
import { useVndDigits } from "@/hooks/use-vnd-digits";
import { formatVnd } from "@/lib/money";
import { cn } from "@/lib/utils";
import { changeBalanceAction } from "../actions";
import type { BalanceChange } from "../types";
import { MoneyInput } from "./money-input";

export function BalanceForm({ balance, moneyIn }: { balance: number | null; moneyIn: number | null }) {
  const [picked, setPicked] = useState<BalanceChange["kind"]>("add");
  const kind = balance === null ? "set" : picked;
  const { digits, display, suffix, set } = useVndDigits(null, { allowZero: true });
  const { error, pending, onSubmit } = useFormAction(changeBalanceAction, {
    onSaved: (fd) => {
      toast.success(fd.get("kind") === "add" ? "Money added" : fd.get("amount") ? "Amount saved" : "Amount removed");
      setPicked("add");
      set("");
    },
  });

  const pick = (next: string) => {
    if (!next) return;
    setPicked(next as BalanceChange["kind"]);
    set(next === "set" && balance !== null && balance >= 0 ? String(balance) : "");
  };

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <Field data-invalid={error ? true : undefined}>
          <div className="flex items-baseline justify-between gap-2">
            <FieldLabel id="balance-label" htmlFor="balance" className="text-base font-semibold">
              Money you have
            </FieldLabel>
            {balance !== null && (
              <span className={cn("tnum text-base font-semibold", balance < 0 && "text-destructive")}>
                {balance < 0 ? `${formatVnd(-balance)} below zero` : formatVnd(balance)}
              </span>
            )}
          </div>
          {balance !== null && (
            <ToggleGroup
              type="single"
              variant="tile"
              size="icon-tile"
              value={kind}
              onValueChange={pick}
              aria-labelledby="balance-label"
              className="grid w-full grid-cols-2"
            >
              <ToggleGroupItem value="add">Add</ToggleGroupItem>
              <ToggleGroupItem value="set">Set</ToggleGroupItem>
            </ToggleGroup>
          )}
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="amount" value={digits} />
          <input type="hidden" name="shown" value={moneyIn ?? ""} />
          <MoneyInput
            id="balance"
            placeholder={kind === "add" ? "Amount to add" : "Not tracked"}
            display={display}
            suffix={suffix}
            onType={set}
            invalid={error !== null}
          />
          <FieldDescription>
            {kind === "add"
              ? "Goes on top of what you have, for a salary or a refund."
              : `What you have right now. Every expense you log takes from it, month after month.${balance === null ? "" : " Leave empty to stop tracking it."}`}
          </FieldDescription>
          {error && <FieldError>{error}</FieldError>}
        </Field>
        <Field orientation="horizontal" className="justify-end">
          <SubmitButton pending={pending}>{kind === "add" ? "Add money" : "Save amount"}</SubmitButton>
        </Field>
      </FieldGroup>
    </form>
  );
}
