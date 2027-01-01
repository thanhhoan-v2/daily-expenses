import type { ReactNode } from "react";
import { Settings, SquarePen } from "lucide-react";
import { IntentLink } from "@/components/intent-link";
import { Button } from "@/components/ui/button";
import { formatMonth, type Ym } from "@/lib/dates";

export function MonthHeader({ month, children }: { month: Ym; children: ReactNode }) {
  return (
    <header className="-mr-3 flex h-12 shrink-0 items-center">
      <h1 className="text-base font-semibold tracking-tight">{formatMonth(month)}</h1>
      <div className="ml-auto">{children}</div>
      <Button asChild variant="ghost" size="icon-lg" className="has-[[data-pending]]:bg-muted">
        <IntentLink href={`/edit?m=${month}`} transitionTypes={["sheet-open"]} aria-label="Edit this month as text">
          <SquarePen />
        </IntentLink>
      </Button>
      <Button asChild variant="ghost" size="icon-lg" className="has-[[data-pending]]:bg-muted">
        <IntentLink href="/settings" transitionTypes={["swap"]} aria-label="Settings">
          <Settings />
        </IntentLink>
      </Button>
    </header>
  );
}
