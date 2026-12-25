import Link from "next/link";
import { ChevronLeft, ChevronRight, Settings, SquarePen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMonth, shiftMonth, type Ym } from "@/lib/dates";

export function MonthHeader({ month, canGoNext }: { month: Ym; canGoNext: boolean }) {
  return (
    <header className="-mx-3 flex h-12 items-center">
      <Button asChild variant="ghost" size="icon-lg">
        <Link href={`/?m=${shiftMonth(month, -1)}`} prefetch={true} aria-label="Previous month">
          <ChevronLeft />
        </Link>
      </Button>
      <h1 className="min-w-[14ch] text-center text-base font-semibold">{formatMonth(month)}</h1>
      {canGoNext && (
        <Button asChild variant="ghost" size="icon-lg">
          <Link href={`/?m=${shiftMonth(month, 1)}`} aria-label="Next month">
            <ChevronRight />
          </Link>
        </Button>
      )}
      <Button asChild variant="ghost" size="icon-lg" className="ml-auto">
        <Link href={`/edit?m=${month}`} transitionTypes={["sheet-open"]} aria-label="Edit this month as text">
          <SquarePen />
        </Link>
      </Button>
      <Button asChild variant="ghost" size="icon-lg">
        <Link href="/settings" transitionTypes={["forward"]} aria-label="Settings">
          <Settings />
        </Link>
      </Button>
    </header>
  );
}
