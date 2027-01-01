"use client";

import { useState, type ReactNode } from "react";
import { LoadingRows, ReceiptRule } from "@/components/receipt";
import type { Category } from "@/features/categories/types";
import { formatDay, formatMonth, type Ym, type Ymd } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { useAutoReload } from "@/hooks/use-reload";
import type { BalanceStatus, BudgetStatus, CategoryTotal, DayGroup, SpendRange } from "../summary";
import { versionUrl } from "../version-url";
import { CategoryBreakdown } from "./category-breakdown";
import { DayList } from "./day-list";
import { MoneyLines } from "./money-lines";
import { MonthCalendar } from "./month-calendar";
import { MonthHeader } from "./month-header";
import { useOpeningMonth } from "./month-nav";
import { useRegister, useShownDays } from "./register";
import { ReloadButton } from "./reload-button";

export function MonthBody({
  month,
  today,
  days,
  byId,
  ranges,
  version,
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
  balance: BalanceStatus | null;
  budget: BudgetStatus | null;
  categoryTotals: CategoryTotal[];
  empty: ReactNode;
}) {
  const opening = useOpeningMonth(month);
  useAutoReload(versionUrl(month), version);
  const { adding, pickDay, pickCategory } = useRegister();
  const { day: picked, categoryId, categoryDays, shown } = useShownDays(month, days, categoryTotals);
  const [entering, setEntering] = useState(false);

  return (
    <>
      <MonthHeader month={opening ?? month}>
        <ReloadButton month={month} version={version} />
      </MonthHeader>
      <div className="-mx-4 flex min-h-0 flex-col overflow-y-auto overscroll-contain px-4">
        <section aria-label="Month summary" hidden={adding} className="shrink-0">
          <MoneyLines balance={balance} budget={budget} loading={opening !== null} />
            <MonthCalendar
              month={opening ?? month}
              days={opening ? [] : categoryDays}
              today={today}
              ranges={ranges}
              picked={opening ? null : picked}
              onPick={(day) => {
                setEntering(true);
                pickDay(day);
              }}
            />
          <ReceiptRule tone="blue" className="mb-0 mt-3" />
        </section>

        {opening && (
          <div role="status" aria-label={`Loading ${formatMonth(opening)}`} className="min-h-40 shrink-0 animate-fade-late pt-3 roomy:min-h-54">
            <LoadingRows count={4} />
          </div>
        )}
        <div hidden={opening !== null} className="-mx-4 flex min-h-40 flex-col overflow-y-auto roomy:min-h-54 roomy:overflow-visible group-data-new-month/receipt:animate-fade [&[hidden]]:hidden">
          {categoryTotals.length > 0 && !adding && (
            <div className="shrink-0 px-4 pt-3">
              <CategoryBreakdown
                totals={categoryTotals}
                byId={byId}
                picked={categoryId}
                onPick={(id) => {
                  setEntering(true);
                  pickCategory(id);
                }}
              />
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
