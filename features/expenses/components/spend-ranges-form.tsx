"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { useFormAction } from "@/hooks/use-form-action";
import { useVndDigits } from "@/hooks/use-vnd-digits";
import { saveSpendRangesAction } from "../actions";
import { DEFAULT_SPEND_RANGES, type SpendRange } from "../summary";
import { spendStyle } from "./spend-style";

const MAX_RANGES = 10;
const NEW_COLORS = ["#9333ea", "#0d9488", "#db2777", "#ca8a04", "#4f46e5", "#65a30d", "#64748b"];

type Row = { id: number; from: number | null; color: string };

const toRows = (ranges: SpendRange[], firstId: number): Row[] => ranges.map((r, i) => ({ ...r, id: firstId + i }));

export function SpendRangesForm({ ranges }: { ranges: SpendRange[] }) {
  const [rows, setRows] = useState(() => toRows(ranges, 0));
  const { error, pending, onSubmit } = useFormAction(saveSpendRangesAction, { onSaved: () => toast.success("Day colors saved") });
  const nextId = Math.max(...rows.map((r) => r.id)) + 1;

  const add = () => {
    const color = NEW_COLORS.find((c) => !rows.some((r) => r.color === c)) ?? NEW_COLORS[0];
    setRows([...rows, { id: nextId, from: null, color }]);
  };

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup className="gap-3">
        <FieldDescription>Each day&apos;s total takes the color of its range. Tap a color to change it.</FieldDescription>
        <ul className="flex flex-col gap-2">
          {rows.map((row, i) => (
            <RangeRow
              key={row.id}
              row={row}
              first={i === 0}
              onColor={(color) => setRows(rows.map((r) => (r.id === row.id ? { ...r, color } : r)))}
              onRemove={() => setRows(rows.filter((r) => r.id !== row.id))}
            />
          ))}
        </ul>
        {error && <FieldError className="animate-appear">{error}</FieldError>}
        <div className="flex justify-between">
          <Button type="button" variant="outline" className="h-11" disabled={rows.length >= MAX_RANGES} onClick={add}>
            <Plus data-icon="inline-start" />
            Add range
          </Button>
          <Button type="button" variant="ghost" className="h-11" onClick={() => setRows(toRows(DEFAULT_SPEND_RANGES, nextId))}>
            Use defaults
          </Button>
        </div>
        <Field orientation="horizontal" className="justify-end">
          <SubmitButton pending={pending}>Save day colors</SubmitButton>
        </Field>
      </FieldGroup>
    </form>
  );
}

function RangeRow({ row, first, onColor, onRemove }: { row: Row; first: boolean; onColor: (color: string) => void; onRemove: () => void }) {
  const { digits, display, set } = useVndDigits(row.from);
  const amount = first ? "0 ₫" : digits ? `${display}.000 ₫` : "new range";
  return (
    <li className="flex animate-appear items-center gap-2">
      <label
        style={{ backgroundColor: row.color }}
        className="relative size-11 shrink-0 rounded-lg border border-input transition-transform duration-150 ease-out focus-within:ring-3 focus-within:ring-ring/50 active:scale-[0.97]"
      >
        <input
          type="color"
          name="color"
          value={row.color}
          onChange={(e) => onColor(e.target.value)}
          aria-label={`Color from ${amount}`}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
        />
      </label>
      <input type="hidden" name="from" value={first ? "0" : digits} />
      {first ? (
        <p style={spendStyle(row.color)} className="tnum flex h-11 flex-1 items-center justify-between pl-2.5 pr-2 text-base font-medium text-spend">
          <span className="text-sm text-muted-foreground">From</span>0 ₫
        </p>
      ) : (
        <InputGroup className="h-11 flex-1">
          <InputGroupAddon>
            <InputGroupText>From</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            inputMode="numeric"
            autoComplete="off"
            enterKeyHint="done"
            placeholder="0"
            aria-label="Range starts at, in thousands"
            value={display}
            onChange={(e) => set(e.target.value)}
            style={spendStyle(row.color)}
            className="tnum text-right font-medium text-spend"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupText>.000 ₫</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      )}
      {first ? (
        <span aria-hidden className="size-11 shrink-0" />
      ) : (
        <Button type="button" variant="ghost" size="icon-lg" aria-label={`Remove range from ${amount}`} onClick={onRemove}>
          <X />
        </Button>
      )}
    </li>
  );
}
