"use client";

import { Button } from "@/components/ui/button";
import { useVndDigits } from "@/hooks/use-vnd-digits";


// Amounts are edited from the end; a caret inside the dot-grouped text would jump on every reformat.
function caretToEnd(e: { currentTarget: HTMLInputElement }) {
  const el = e.currentTarget;
  requestAnimationFrame(() => el.setSelectionRange(el.value.length, el.value.length));
}


/** The big amount entry at the top of the expense form. The one bold element of the app. */
export function AmountField({ initial, autoFocus }: { initial: number | null; autoFocus?: boolean }) {
  const { digits, display, set } = useVndDigits(initial);
  return (
    <div className="flex flex-col items-center px-5 pb-6 pt-2">
      <label htmlFor="amount" className="text-sm text-muted-foreground">
        Amount
      </label>
      <div className="mt-2 flex max-w-full items-baseline gap-1.5 border-b-2 border-transparent pb-1 focus-within:border-foreground">
        <input
          id="amount"
          inputMode="numeric"
          autoComplete="off"
          enterKeyHint="next"
          placeholder="0"
          autoFocus={autoFocus}
          onFocus={caretToEnd}
          value={display}
          onChange={(e) => set(e.target.value)}
          // Digits are tabular (1ch each); the dot separators are narrower.
          style={{ width: `${Math.max(digits.length, 1) + (display.length - digits.length) * 0.32 + 0.1}ch` }}
          className="tnum min-w-0 max-w-full bg-transparent text-center text-5xl font-semibold tracking-tight outline-none placeholder:text-subtle-foreground"
        />
        <span aria-hidden className="text-2xl font-medium text-muted-foreground">
          ₫
        </span>
      </div>
      <input type="hidden" name="amount" value={digits} />
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label="Add three zeros"
        onClick={() => digits && set(digits + "000")}
        className="tnum mt-4 rounded-full px-4"
      >
        000
      </Button>
    </div>
  );
}
