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
  today,
  days,
  byId,
  ranges,
  version,
  spent,
  meters,
  breakdown,
  empty,
}: {
  month: Ym;
  today: Ymd;
  days: DayGroup[];
  byId: Map<string, Category>;
  ranges: SpendRange[];
  version: string;
  spent: ReactNode;
  meters: ReactNode | null;
  breakdown: ReactNode | null;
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
  const [onlyDay, setOnlyDay] = useState<Ymd | null>(null);
  const calendarInSummary = meters === null;
  const calendarPinned = calendarInSummary && !open;
  const shownDay = open ? picked : onlyDay;
  const shown = open || onlyDay ? days.filter((d) => d.day === shownDay) : days;

  const pick = (day: Ymd | null) => {
    if (!day) return;
    setEntering(true);
    lastPicked = day;
    setPicked(day);
  };
  const pickOnly = (day: Ymd | null) => {
    setEntering(true);
    setOnlyDay(day);
  };
  const toggle = () => {
    setEntering(true);
    toggleCalendar();
  };

  const summary = (
    <>
      <section aria-label="Month summary" className="pt-3">
        {spent}
        {meters ?? (
          <div className="pt-4">
            <MonthCalendar month={month} days={days} today={today} ranges={ranges} picked={onlyDay} onPick={pickOnly} />
          </div>
        )}
      </section>
      <ReceiptRule tone="blue" className={breakdown && !calendarInSummary ? undefined : "mb-0 in-data-calendar-pinned:mt-3"} />
      {!calendarInSummary && breakdown}
    </>
  );
  const list = (
    <>
      {shown.length > 0 && <DayList days={shown} byId={byId} today={today} ranges={ranges} />}
      {shown.length === 0 && !open && !onlyDay && empty}
      {shown.length === 0 && (open || onlyDay) && (
        <p className="text-sm text-muted-foreground">{shownDay ? `${formatDay(shownDay, today)}: nothing spent` : "Nothing spent this month"}</p>
      )}
    </>
  );

  return (
    <>
      <MonthHeader month={month} calendarOpen={open} onToggleCalendar={toggle} />
      <Collapsible open={!open} data-calendar-pinned={calendarInSummary || undefined} className="shrink-0">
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
        data-calendar-pinned={calendarPinned || undefined}
        className={cn("-mx-4 flex min-h-0 flex-col", calendarPinned && "overflow-y-auto overscroll-contain roomy:overflow-visible")}
      >
        {calendarPinned && breakdown && <div className="shrink-0 px-4 pt-3">{breakdown}</div>}
        <div
          key={open ? picked : (onlyDay ?? "month")}
          onAnimationEnd={() => setEntering(false)}
          className={cn(
            "min-h-0 overflow-y-auto overscroll-contain px-4 pb-6 pt-5",
            calendarPinned && "shrink-0 overflow-visible roomy:shrink roomy:overflow-y-auto roomy:pt-3",
            entering && "animate-appear",
          )}
        >
          {list}
        </div>
      </div>
    </>
  );
}
