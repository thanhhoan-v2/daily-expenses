"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { IntentLink } from "@/components/intent-link";
import { Button } from "@/components/ui/button";
import type { Category } from "@/features/categories/types";
import { shiftMonth, type Ym, type Ymd } from "@/lib/dates";
import { monthUrl } from "../month-url";
import { Keypad } from "./keypad";
import { useMonthNav, type MonthStep } from "./month-nav";
import { useRegister } from "./register";

export type MonthBounds = { month: Ym; thisMonth: Ym; lastMonth: Ym };

/** The keypad needs a category to save to, so without one Add expense opens the form, where the first is made. */
export function AddExpenseBar({ months, categories, today }: { months?: MonthBounds; categories?: Category[]; today?: Ymd }) {
  const { adding, setAdding } = useRegister();
  if (adding && months && categories && today) return <Keypad categories={categories} month={months.month} today={today} />;
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-md items-center gap-2 bg-background px-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))] pt-3">
      <MonthArrow months={months} step={-1} label="Previous month">
        <ChevronLeft />
      </MonthArrow>
      {categories?.length === 0 ? (
        <Button asChild size="lg" className="min-w-0 flex-1">
          <IntentLink href="/new" transitionTypes={["sheet-open"]}>
            Add expense
          </IntentLink>
        </Button>
      ) : (
        <Button type="button" size="lg" className="min-w-0 flex-1" onClick={() => setAdding(true)}>
          Add expense
        </Button>
      )}
      <MonthArrow months={months} step={1} label="Next month">
        <ChevronRight />
      </MonthArrow>
    </div>
  );
}

function MonthArrow({ months, step, label, children }: { months?: MonthBounds; step: MonthStep; label: string; children: ReactNode }) {
  const { target, lastStep, open } = useMonthNav();
  const { pickDay, pickCategory } = useRegister();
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
        prefetch={lastStep === step && to !== months.thisMonth}
        onNavigate={(e) => {
          e.preventDefault();
          pickDay(null);
          pickCategory(null);
          open(to, url, step);
        }}
        aria-label={label}
      >
        {children}
      </Link>
    </Button>
  );
}
