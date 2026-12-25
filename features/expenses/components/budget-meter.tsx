import type { CSSProperties } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatVnd } from "@/lib/money";
import { barcode } from "../barcode";
import type { BudgetStatus } from "../summary";

export function BudgetMeter({ status }: { status: BudgetStatus | null }) {
  if (!status) {
    return (
      <Link
        href="/settings"
        transitionTypes={["forward"]}
        className="mt-1 inline-flex min-h-11 items-center text-sm text-muted-foreground underline underline-offset-4"
      >
        Set a monthly budget
      </Link>
    );
  }
  return (
    <div className="mt-4">
      <div
        role="meter"
        aria-label="Budget used"
        aria-valuemin={0}
        aria-valuemax={status.budget}
        aria-valuenow={Math.min(status.spent, status.budget)}
        className="flex h-11 gap-0.5"
      >
        {barcode(status.used).map((bar, i) => (
          <span
            key={i}
            className={cn(
              "origin-bottom in-data-printing:animate-bar",
              !bar.filled ? "bg-foreground/15" : status.over ? "bg-destructive" : "bg-foreground",
            )}
            style={{ flexGrow: bar.width, animationDelay: `${300 + i * 8}ms` } as CSSProperties}
          />
        ))}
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
