"use client";

import Link from "next/link";
import { addTransitionType, useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { X } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { SubmitButton } from "@/components/submit-button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CategoryIcon } from "@/features/categories/components/category-icon";
import { formatMonth, monthOf } from "@/lib/dates";
import { settled } from "@/lib/settled";
import { cn } from "@/lib/utils";
import { saveMonthEditAction } from "../actions";
import type { ExpenseInput } from "../input";
import { monthUrl } from "../month-url";
import { defaultCategory, readMonthText, setLineCategory, writeMonthText, type MonthPlan, type MonthTextContext } from "../month-text";

const toRaw = (e: ExpenseInput & { id: string }) => ({ ...e, amount: String(e.amount) });

function describePlan({ added, changed, removed }: MonthPlan): string {
  const parts = [
    added.length > 0 && `${added.length} added`,
    changed.length > 0 && `${changed.length} changed`,
    removed.length > 0 && `${removed.length} deleted`,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "No changes yet";
}

/** Give it a key that changes with the expenses: Next.js keeps a closed screen's state, and old text must not meet new expenses. */
export function MonthTextForm({ context }: { context: MonthTextContext }) {
  const { month, categories } = context;
  const [opened] = useState(() => writeMonthText(context));
  const [text, setText] = useState(opened.text);
  const [error, setError] = useState<string | null>(null);
  const [armed, setArmed] = useState(false);
  const [saving, startSave] = useTransition();
  const area = useRef<HTMLTextAreaElement>(null);
  const newIds = useRef<string[]>([]);

  const reading = readMonthText(text, context);
  const deletes = reading.ok ? reading.plan.removed.length : 0;
  const fallback = defaultCategory(context);
  const unchanged = reading.ok && describePlan(reading.plan) === "No changes yet";

  useEffect(() => {
    area.current?.focus({ preventScroll: true });
    area.current?.setSelectionRange(opened.caret, opened.caret);
  }, [opened]);

  const change = (next: string) => {
    setText(next);
    setError(null);
    setArmed(false);
  };

  const pickCategory = (name: string) => {
    const el = area.current;
    if (!el) return;
    const next = setLineCategory(text, el.selectionStart, name, categories);
    flushSync(() => change(next.text));
    el.focus({ preventScroll: true });
    el.setSelectionRange(next.caret, next.caret);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reading.ok) {
      const lines = text.split("\n");
      const end = lines.slice(0, reading.line + 1).join("\n").length;
      area.current?.focus();
      area.current?.setSelectionRange(end, end);
      setError(reading.message);
      return;
    }
    if (deletes > 0 && !armed) {
      setArmed(true);
      return;
    }
    const { added, changed, removed } = reading.plan;
    while (newIds.current.length < added.length) newIds.current.push(crypto.randomUUID());
    const save = [...changed, ...added.map((a, i) => ({ ...a, id: newIds.current[i] }))].map(toRaw);
    startSave(async () => {
      addTransitionType("sheet-close");
      // Success redirects; only a failure comes back.
      const res = await settled(saveMonthEditAction({ save, remove: removed }, month));
      setError(res.error);
      setArmed(false);
    });
  };

  return (
    <form onSubmit={onSubmit} className="flex min-h-dvh flex-col bg-card pt-safe">
      <div className="px-1">
        <PageHeader
          title={formatMonth(month)}
          leading={
            <Button asChild variant="ghost" size="icon-lg">
              <Link href={monthUrl(month, monthOf(context.today))} transitionTypes={["sheet-close"]} aria-label="Close">
                <X />
              </Link>
            </Button>
          }
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 px-4 pt-2">
        <p id="month-text-help" className="text-sm text-muted-foreground">
          One expense per line: 45k phở bò #category
          {fallback && <span className="block truncate">No category? Goes to {fallback.name}.</span>}
        </p>
        <Textarea
          ref={area}
          value={text}
          onChange={(e) => change(e.target.value)}
          disabled={saving}
          aria-label="Expenses as text"
          aria-describedby="month-text-help"
          aria-invalid={error ? true : undefined}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          className="min-h-60 flex-1 resize-none rounded-none border-0 p-0 pb-4 leading-7 focus-visible:ring-0 aria-invalid:ring-0 md:text-base"
        />
      </div>

      <div className="sticky bottom-0 border-t border-dashed bg-card pb-[calc(12px+env(safe-area-inset-bottom,0px))] pt-3">
        <div role="group" aria-label="Set the line's category" className="flex gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
          {categories
            .filter((c) => !c.archived)
            .map((c) => (
              <Button
                key={c.id}
                type="button"
                variant="outline"
                size="lg"
                disabled={saving}
                // Keeps the keyboard open and the caret on its line.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pickCategory(c.name)}
                className="shrink-0 px-3 font-normal"
              >
                <CategoryIcon icon={c.icon} />
                {c.name}
              </Button>
            ))}
        </div>
        <div className="px-4">
          {error ? (
            <Alert variant="destructive" className="mb-3 animate-appear border-destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : (
            <p role="status" className="mb-3 truncate text-sm text-muted-foreground">
              {reading.ok ? describePlan(reading.plan) : reading.message}
            </p>
          )}
          <SubmitButton size="lg" pending={saving} disabled={unchanged} variant={armed ? "destructive" : "default"} className="w-full">
            <span key={String(armed)} className={cn(armed && "animate-fade")}>
              {armed ? `Tap again to delete ${deletes}` : "Save changes"}
            </span>
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
