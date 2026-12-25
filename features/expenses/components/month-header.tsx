import Link from "next/link";
import { ChevronDown, ChevronLeft, ChevronRight, Settings, SquarePen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMonth, shiftMonth, type Ym } from "@/lib/dates";

export function MonthHeader({
  month,
  canGoNext,
  calendarOpen,
  onToggleCalendar,
}: {
  month: Ym;
  canGoNext: boolean;
  calendarOpen: boolean;
  onToggleCalendar: () => void;
}) {
  return (
    <header className="-mx-3 flex h-12 shrink-0 items-center">
      <Button asChild variant="ghost" size="icon-lg">
        <Link href={`/?m=${shiftMonth(month, -1)}`} prefetch={true} aria-label="Previous month">
          <ChevronLeft />
        </Link>
      </Button>
      <h1>
        <Button
          type="button"
          variant="ghost"
          aria-expanded={calendarOpen}
          aria-label={`${formatMonth(month)}, calendar`}
          onClick={onToggleCalendar}
          className="h-11 gap-0.5 px-1 text-base font-semibold tracking-tight aria-expanded:bg-transparent"
        >
          {formatMonth(month)}
          <ChevronDown className="text-subtle-foreground transition-transform duration-320 ease-(--ease-fold) in-aria-expanded:rotate-180" />
        </Button>
      </h1>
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
