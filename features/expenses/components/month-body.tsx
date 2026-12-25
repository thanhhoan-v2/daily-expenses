"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { ReceiptRule } from "@/components/receipt";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import type { Category } from "@/features/categories/types";
import { formatDay, monthOf, type Ym, type Ymd } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { useAutoReload } from "@/hooks/use-reload";
import type { DayGroup, SpendRange } from "../summary";
import { versionUrl } from "../version-url";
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

// A new expense remounts the month, which would jump the calendar back to today.
let lastPicked: Ymd | null = null;

export function MonthBody({
  month,
  canGoNext,
  today,
  days,
  byId,
  ranges,
  version,
  summary,
  empty,
}: {
  month: Ym;
  canGoNext: boolean;
  today: Ymd;
  days: DayGroup[];
  byId: Map<string, Category>;
  ranges: SpendRange[];
  version: string;
  summary: ReactNode;
  empty: ReactNode;
}) {
  const open = useSyncExternalStore(
    subscribe,
    () => calendarOpen,
    () => false,
  );
  useAutoReload(versionUrl(month), version);
  const [picked, setPicked] = useState<Ymd | null>(() => {
    if (lastPicked && monthOf(lastPicked) === month) return lastPicked;
    return month === monthOf(today) ? today : (days[0]?.day ?? null);
  });
  const [entering, setEntering] = useState(false);
  const pickedDay = days.filter((d) => d.day === picked);

  const pick = (day: Ymd) => {
    setEntering(true);
    lastPicked = day;
    setPicked(day);
  };
  const toggle = () => {
    setEntering(true);
    toggleCalendar();
  };

  return (
    <>
      <MonthHeader month={month} canGoNext={canGoNext} calendarOpen={open} onToggleCalendar={toggle} />
      <Collapsible open={!open} className="shrink-0">
        <CollapsibleContent>{summary}</CollapsibleContent>
      </Collapsible>
      <Collapsible open={open} className="-mx-1 shrink-0">
        <CollapsibleContent>
          <div className="px-1 pt-3">
            <MonthCalendar month={month} days={days} today={today} ranges={ranges} picked={picked} onPick={pick} />
          </div>
          <ReceiptRule tone="amber" className="mx-1 mb-0" />
        </CollapsibleContent>
      </Collapsible>

      <div
        key={open ? picked : "month"}
        onAnimationEnd={() => setEntering(false)}
        className={cn("-mx-4 min-h-0 overflow-y-auto overscroll-contain px-4 pb-6 pt-5", entering && "animate-appear")}
      >
        {!open && (days.length > 0 ? <DayList days={days} byId={byId} today={today} ranges={ranges} /> : empty)}
        {open && pickedDay.length > 0 && <DayList days={pickedDay} byId={byId} today={today} ranges={ranges} />}
        {open && pickedDay.length === 0 && (
          <p className="text-sm text-muted-foreground">{picked ? `${formatDay(picked, today)}: nothing spent` : "Nothing spent this month"}</p>
        )}
      </div>
    </>
  );
}
