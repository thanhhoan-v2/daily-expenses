"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { ReceiptRule } from "@/components/receipt";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import type { Category } from "@/features/categories/types";
import { formatDay, monthOf, type Ym, type Ymd } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { DayGroup } from "../summary";
import { DayList } from "./day-list";
import { MonthCalendar } from "./month-calendar";
import { MonthHeader } from "./month-header";

// Shared by every month screen, so the calendar stays open across months and after a save.
let calendarOpen = false;
const listeners = new Set<() => void>();
const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
};
const toggleCalendar = () => {
  calendarOpen = !calendarOpen;
  listeners.forEach((l) => l());
};

export function MonthBody({
  month,
  canGoNext,
  today,
  days,
  byId,
  summary,
  empty,
}: {
  month: Ym;
  canGoNext: boolean;
  today: Ymd;
  days: DayGroup[];
  byId: Map<string, Category>;
  summary: ReactNode;
  empty: ReactNode;
}) {
  const open = useSyncExternalStore(
    subscribe,
    () => calendarOpen,
    () => false,
  );
  const [picked, setPicked] = useState<Ymd | null>(month === monthOf(today) ? today : (days[0]?.day ?? null));
  const [entering, setEntering] = useState(false);
  const pickedDay = days.filter((d) => d.day === picked);

  const toggle = () => {
    setEntering(true);
    toggleCalendar();
  };

  return (
    <>
      <MonthHeader month={month} canGoNext={canGoNext} calendarOpen={open} onToggleCalendar={toggle} />
      <Collapsible open={!open} className="shrink-0">
        <CollapsibleContent className="duration-300">{summary}</CollapsibleContent>
      </Collapsible>
      <Collapsible open={open} className="-mx-1 shrink-0">
        <CollapsibleContent className="px-1 duration-300">
          <div className="pt-3">
            <MonthCalendar month={month} days={days} today={today} picked={picked} onPick={setPicked} />
          </div>
          <ReceiptRule tone="amber" className="mb-0" />
        </CollapsibleContent>
      </Collapsible>

      <div
        key={open ? "day" : "month"}
        onAnimationEnd={() => setEntering(false)}
        className={cn("-mx-4 min-h-0 overflow-y-auto overscroll-contain px-4 pb-6 pt-5", entering && "animate-appear")}
      >
        {!open && (days.length > 0 ? <DayList days={days} byId={byId} today={today} /> : empty)}
        {open && pickedDay.length > 0 && <DayList days={pickedDay} byId={byId} today={today} />}
        {open && pickedDay.length === 0 && (
          <p className="text-sm text-muted-foreground">{picked ? `${formatDay(picked, today)}: nothing spent` : "Nothing spent this month"}</p>
        )}
      </div>
    </>
  );
}
