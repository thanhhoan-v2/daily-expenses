"use client";

import { useState, type ReactNode } from "react";
import { ReceiptRule } from "@/components/receipt";
import type { Category } from "@/features/categories/types";
import { formatDay, type Ym, type Ymd } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { useAutoReload } from "@/hooks/use-reload";
import { daysInCategory, type CategoryTotal, type DayGroup, type SpendRange } from "../summary";
import { versionUrl } from "../version-url";
import { CategoryBreakdown } from "./category-breakdown";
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
  categoryTotals,
  empty,
}: {
  month: Ym;
  today: Ymd;
  days: DayGroup[];
  byId: Map<string, Category>;
  ranges: SpendRange[];
  version: string;
  totals: ReactNode;
  categoryTotals: CategoryTotal[];
  empty: ReactNode;
}) {
  useAutoReload(versionUrl(month), version);
  const [picked, setPicked] = useState<Ymd | null>(null);
  const [entering, setEntering] = useState(false);
  const [pickedCategory, setPickedCategory] = useState<string | null>(null);
  // A reload can remove the picked category's last expense, and its row with it.
  const categoryId = categoryTotals.some((t) => t.categoryId === pickedCategory) ? pickedCategory : null;
  const categoryDays = daysInCategory(days, categoryId);
  const shown = picked ? categoryDays.filter((d) => d.day === picked) : categoryDays;

  const pick = (day: Ymd | null) => {
    setEntering(true);
    setPicked(day);
  };

  const pickCategory = (id: string | null) => {
    setEntering(true);
    setPickedCategory(id);
  };

  return (
    <>
      <MonthHeader month={month} />
      <div className="-mx-4 flex min-h-0 flex-col overflow-y-auto overscroll-contain px-4">
        <section aria-label="Month summary" className="shrink-0 pt-3">
          {totals}
          <div className="pt-4">
            <MonthCalendar month={month} days={categoryDays} today={today} ranges={ranges} picked={picked} onPick={pick} />
          </div>
          <ReceiptRule tone="blue" className="mb-0 mt-3" />
        </section>

        <div className="-mx-4 flex min-h-40 flex-col overflow-y-auto roomy:min-h-54 roomy:overflow-visible">
          {categoryTotals.length > 0 && (
            <div className="shrink-0 px-4 pt-3">
              <CategoryBreakdown totals={categoryTotals} byId={byId} picked={categoryId} onPick={pickCategory} />
              <ReceiptRule tone="amber" className="mb-0 roomy:mt-3" />
            </div>
          )}
          <div
            key={`${picked}-${categoryId}`}
            onAnimationEnd={() => setEntering(false)}
            className={cn("shrink-0 px-4 pb-6 pt-5 roomy:min-h-0 roomy:shrink roomy:overflow-y-auto roomy:pt-3", entering && "animate-appear")}
          >
            {shown.length > 0 ? (
              <DayList days={shown} byId={byId} today={today} ranges={ranges} />
            ) : picked ? (
              <p className="text-sm text-muted-foreground">{formatDay(picked, today)}: nothing spent{categoryId && ` on ${byId.get(categoryId)?.name ?? "Unknown"}`}</p>
            ) : (
              empty
            )}
          </div>
        </div>
      </div>
    </>
  );
}
