import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { shiftMonth, type Ym } from "@/lib/dates";

export function AddExpenseBar({ month, canGoNext = false }: { month?: Ym; canGoNext?: boolean }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-md items-center gap-2 bg-background px-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))] pt-3">
      <MonthArrow to={month && shiftMonth(month, -1)} label="Previous month">
        <ChevronLeft />
      </MonthArrow>
      <Button asChild size="lg" className="min-w-0 flex-1">
        <Link href="/new" prefetch={true} transitionTypes={["sheet-open"]}>
          Add expense
        </Link>
      </Button>
      <MonthArrow to={month && canGoNext ? shiftMonth(month, 1) : undefined} label="Next month">
        <ChevronRight />
      </MonthArrow>
    </div>
  );
}

function MonthArrow({ to, label, children }: { to?: Ym; label: string; children: ReactNode }) {
  if (!to) {
    return (
      <Button type="button" variant="outline" size="icon-lg" disabled aria-label={label}>
        {children}
      </Button>
    );
  }
  return (
    <Button asChild variant="outline" size="icon-lg">
      <Link href={`/?m=${to}`} aria-label={label}>
        {children}
      </Link>
    </Button>
  );
}
