"use client";

import { useEffect, useRef } from "react";
import { useVndDigits } from "@/hooks/use-vnd-digits";
import { cn } from "@/lib/utils";

// Amounts are edited from the end; a caret inside the dot-grouped text would jump on every reformat.
function caretToEnd(e: { currentTarget: HTMLInputElement }) {
  const el = e.currentTarget;
  requestAnimationFrame(() => el.setSelectionRange(el.value.length, el.value.length));
}

export function AmountField({ initial, autoFocus }: { initial: number | null; autoFocus?: boolean }) {
  const { digits, display, suffix, set } = useVndDigits(initial);
  const input = useRef<HTMLInputElement>(null);
  // The attribute alone works once: Next.js renders the preloaded form out of sight and shows a closed one again without mounting it.
  useEffect(() => {
    if (autoFocus) input.current?.focus();
  }, [autoFocus]);
  return (
    <div className="px-4 pb-6 pt-2">
      <label htmlFor="amount" className="text-sm text-muted-foreground">
        Amount
      </label>
      <div className="flex h-16 items-baseline border-b-2 border-input transition-colors focus-within:border-foreground">
        <input
          ref={input}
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
            display.length > 7 ? "text-3xl" : "text-5xl",
          )}
        />
        <span aria-hidden className="tnum shrink-0 pl-1 text-2xl font-medium text-muted-foreground">
          {suffix}
        </span>
      </div>
      <input type="hidden" name="amount" value={digits} />
    </div>
  );
}
