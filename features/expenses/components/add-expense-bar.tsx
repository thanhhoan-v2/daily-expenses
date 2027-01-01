"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { shiftMonth, type Ym } from "@/lib/dates";
import { monthUrl } from "../month-url";
import { useMonthNav, type MonthStep } from "./month-nav";

export type MonthBounds = { month: Ym; thisMonth: Ym; lastMonth: Ym };

export function AddExpenseBar({ months }: { months?: MonthBounds }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-md items-center gap-2 bg-background px-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))] pt-3">
      <MonthArrow months={months} step={-1} label="Previous month">
        <ChevronLeft />
      </MonthArrow>
      <Button asChild size="lg" className="min-w-0 flex-1">
        <Link href="/new" prefetch={true} transitionTypes={["sheet-open"]}>
          Add expense
        </Link>
      </Button>
      <MonthArrow months={months} step={1} label="Next month">
        <ChevronRight />
      </MonthArrow>
    </div>
  );
}

function MonthArrow({ months, step, label, children }: { months?: MonthBounds; step: MonthStep; label: string; children: ReactNode }) {
  const { target, lastStep, open } = useMonthNav();
  const to = months && shiftMonth(target ?? months.month, step);
  if (!to || to > months.lastMonth) {
    return (
      <Button type="button" variant="outline" size="icon-lg" disabled aria-label={label}>
        {children}
      </Button>
    );
  }
  const url = monthUrl(to, months.thisMonth);
  return (
    <Button asChild variant="outline" size="icon-lg">
      <Link
        href={url}
        // Preloading costs mobile data, so only in the direction already being browsed.
        prefetch={lastStep === step && to !== months.thisMonth ? true : null}
        onNavigate={(e) => {
          e.preventDefault();
          open(to, url, step);
        }}
        aria-label={label}
      >
        {children}
      </Link>
    </Button>
  );
}
