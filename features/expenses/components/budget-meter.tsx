import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatVnd } from "@/lib/money";
import type { BudgetStatus } from "../summary";

export function BudgetMeter({ status }: { status: BudgetStatus | null }) {
  if (!status) {
    return (
      <Link href="/settings" className="mt-2 inline-block text-sm text-muted-foreground underline underline-offset-4">
        Set a monthly budget
      </Link>
    );
  }
  return (
    <div className="mt-3">
      <div
        role="meter"
        aria-label="Budget used"
        aria-valuemin={0}
        aria-valuemax={status.budget}
        aria-valuenow={Math.min(status.spent, status.budget)}
        className="h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn("h-full rounded-full", status.over ? "bg-destructive" : "bg-primary")}
          style={{ width: `${status.used * 100}%` }}
        />
      </div>
      <p className="tnum mt-2 text-sm text-muted-foreground">
        {status.over ? (
          <span className="text-destructive">{formatVnd(-status.remaining)} over budget</span>
        ) : (
          <>
            <span className="text-foreground">{formatVnd(status.remaining)}</span> left of {formatVnd(status.budget)}
          </>
        )}
      </p>
    </div>
  );
}
