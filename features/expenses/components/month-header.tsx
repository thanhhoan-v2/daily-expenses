import Link from "next/link";
import { Settings, SquarePen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMonth, type Ym } from "@/lib/dates";

export function MonthHeader({ month }: { month: Ym }) {
  return (
    <header className="-mr-3 flex h-12 shrink-0 items-center">
      <h1 className="text-base font-semibold tracking-tight">{formatMonth(month)}</h1>
      <Button asChild variant="ghost" size="icon-lg" className="ml-auto">
        <Link href={`/edit?m=${month}`} transitionTypes={["sheet-open"]} aria-label="Edit this month as text">
          <SquarePen />
        </Link>
      </Button>
      <Button asChild variant="ghost" size="icon-lg">
        <Link href="/settings" transitionTypes={["swap"]} aria-label="Settings">
          <Settings />
        </Link>
      </Button>
    </header>
  );
}
