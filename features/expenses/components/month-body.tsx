"use client";

import { useState, type ReactNode } from "react";
import { ReceiptRule } from "@/components/receipt";
import type { Category } from "@/features/categories/types";
import { formatDay, type Ym, type Ymd } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { useAutoReload } from "@/hooks/use-reload";
import type { DayGroup, SpendRange } from "../summary";
import { versionUrl } from "../version-url";
import { DayList } from "./day-list";
import { MonthCalendar } from "./month-calendar";
import { MonthHeader } from "./month-header";

export function MonthBody({
  month,
  today,
  days,
  byId,
  ranges,
  version,
  totals,
  breakdown,
  empty,
}: {
  month: Ym;
  today: Ymd;
  days: DayGroup[];
  byId: Map<string, Category>;
  ranges: SpendRange[];
  version: string;
  totals: ReactNode;
  breakdown: ReactNode | null;
  empty: ReactNode;
}) {
  useAutoReload(versionUrl(month), version);
  const [picked, setPicked] = useState<Ymd | null>(null);
  const [entering, setEntering] = useState(false);
  const shown = picked ? days.filter((d) => d.day === picked) : days;

  const pick = (day: Ymd | null) => {
    setEntering(true);
    setPicked(day);
  };

  return (
    <>
      <MonthHeader month={month} />
      <div className="-mx-4 flex min-h-0 flex-col overflow-y-auto overscroll-contain px-4">
        <section aria-label="Month summary" className="shrink-0 pt-3">
          {totals}
          <div className="pt-4">
            <MonthCalendar month={month} days={days} today={today} ranges={ranges} picked={picked} onPick={pick} />
          </div>
          <ReceiptRule tone="blue" className="mb-0 mt-3" />
        </section>

        <div className="-mx-4 flex min-h-40 flex-col overflow-y-auto roomy:min-h-54 roomy:overflow-visible">
          {breakdown && <div className="shrink-0 px-4 pt-3">{breakdown}</div>}
          <div
            key={picked ?? "month"}
            onAnimationEnd={() => setEntering(false)}
            className={cn("shrink-0 px-4 pb-6 pt-5 roomy:min-h-0 roomy:shrink roomy:overflow-y-auto roomy:pt-3", entering && "animate-appear")}
          >
            {shown.length > 0 ? (
              <DayList days={shown} byId={byId} today={today} ranges={ranges} />
            ) : picked ? (
              <p className="text-sm text-muted-foreground">{formatDay(picked, today)}: nothing spent</p>
            ) : (
              empty
            )}
          </div>
        </div>
      </div>
    </>
  );
}
