"use client";

import { useState, type ReactNode } from "react";
import { LoadingRows, ReceiptRule } from "@/components/receipt";
import { Skeleton } from "@/components/ui/skeleton";
import type { Category } from "@/features/categories/types";
import { formatDay, formatMonth, type Ym, type Ymd } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { useAutoReload } from "@/hooks/use-reload";
import { daysInCategory, type BalanceStatus, type BudgetStatus, type CategoryTotal, type DayGroup, type SpendRange } from "../summary";
import { versionUrl } from "../version-url";
import { CategoryBreakdown } from "./category-breakdown";
import { DayList } from "./day-list";
import { MoneyLines } from "./money-lines";
import { MonthCalendar } from "./month-calendar";
import { MonthHeader } from "./month-header";
import { useOpeningMonth } from "./month-nav";
import { MonthTotal } from "./month-receipt";
import { ReloadButton } from "./reload-button";

export function MonthBody({
  month,
  today,
  days,
  byId,
  ranges,
  version,
  total,
  balance,
  budget,
  categoryTotals,
  empty,
}: {
  month: Ym;
  today: Ymd;
  days: DayGroup[];
  byId: Map<string, Category>;
  ranges: SpendRange[];
  version: string;
  total: number;
  balance: BalanceStatus | null;
  budget: BudgetStatus | null;
  categoryTotals: CategoryTotal[];
  empty: ReactNode;
}) {
  const opening = useOpeningMonth(month);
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
      <MonthHeader month={opening ?? month} />
      <div className="-mx-4 flex min-h-0 flex-col overflow-y-auto overscroll-contain px-4">
        <section aria-label="Month summary" className="shrink-0 pt-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">Spent</p>
              {opening ? (
                <div className="flex h-10 animate-fade-late items-center">
                  <Skeleton className="h-7 w-32 animate-none" />
                </div>
              ) : (
                <MonthTotal total={total} />
              )}
            </div>
            <ReloadButton month={month} version={version} />
          </div>
          <MoneyLines balance={balance} budget={budget} loading={opening !== null} />
          <div className="pt-4">
            <MonthCalendar
              month={opening ?? month}
              days={opening ? [] : categoryDays}
              today={today}
              ranges={ranges}
              picked={opening ? null : picked}
              onPick={pick}
            />
          </div>
          <ReceiptRule tone="blue" className="mb-0 mt-3" />
        </section>

        {opening && (
          <div role="status" aria-label={`Loading ${formatMonth(opening)}`} className="min-h-40 shrink-0 animate-fade-late pt-3 roomy:min-h-54">
            <LoadingRows count={4} />
          </div>
        )}
        <div hidden={opening !== null} className="-mx-4 flex min-h-40 flex-col overflow-y-auto roomy:min-h-54 roomy:overflow-visible group-data-new-month/receipt:animate-fade [&[hidden]]:hidden">
          {categoryTotals.length > 0 && (
            <div className="shrink-0 px-4 pt-3">
              <CategoryBreakdown totals={categoryTotals} byId={byId} picked={categoryId} onPick={pickCategory} />
              <ReceiptRule tone="amber" className="mb-0 roomy:mt-3" />
            </div>
          )}
          <div
            key={`${picked}-${categoryId}`}
            className="shrink-0 px-4 pb-6 pt-5 roomy:min-h-0 roomy:shrink roomy:scroll-fade roomy:scroll-fade-8 roomy:overflow-y-auto roomy:pt-3"
          >
            <div onAnimationEnd={() => setEntering(false)} className={cn(entering && "animate-appear")}>
              {shown.length > 0 ? (
                <DayList days={shown} byId={byId} today={today} ranges={ranges} />
              ) : picked ? (
                <p className="text-sm text-muted-foreground">{formatDay(picked, today, false)}: nothing spent{categoryId && ` on ${byId.get(categoryId)?.name ?? "Unknown"}`}</p>
              ) : (
                empty
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
