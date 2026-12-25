"use client";

import { Button } from "@/components/ui/button";
import { useVndDigits } from "@/hooks/use-vnd-digits";
import { cn } from "@/lib/utils";

// Amounts are edited from the end; a caret inside the dot-grouped text would jump on every reformat.
function caretToEnd(e: { currentTarget: HTMLInputElement }) {
  const el = e.currentTarget;
  requestAnimationFrame(() => el.setSelectionRange(el.value.length, el.value.length));
}

export function AmountField({ initial, autoFocus }: { initial: number | null; autoFocus?: boolean }) {
  const { digits, display, set } = useVndDigits(initial);
  return (
    <div className="px-4 pb-6 pt-2">
      <label htmlFor="amount" className="text-sm text-muted-foreground">
        Amount
      </label>
      <div className="flex h-16 items-baseline gap-2 border-b-2 border-input transition-colors focus-within:border-foreground">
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
          className={cn(
            "tnum w-full min-w-0 bg-transparent text-right font-semibold tracking-tighter outline-none placeholder:text-subtle-foreground",
            display.length > 11 ? "text-3xl" : "text-5xl",
          )}
        />
        <span aria-hidden className="text-2xl font-medium text-muted-foreground">
          ₫
        </span>
      </div>
      <input type="hidden" name="amount" value={digits} />
      <div className="mt-3 flex justify-end">
        <Button type="button" variant="outline" aria-label="Add three zeros" onClick={() => digits && set(digits + "000")} className="tnum h-11">
          000
        </Button>
      </div>
    </div>
  );
}
