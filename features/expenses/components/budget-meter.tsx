import type { ComponentProps, CSSProperties } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatVnd } from "@/lib/money";
import { barcode } from "../barcode";
import type { BalanceStatus, BudgetStatus } from "../summary";

export function BudgetMeters({ balance, budget }: { balance: BalanceStatus | null; budget: BudgetStatus | null }) {
  return (
    <>
      {balance ? <BalanceMeter status={balance} /> : <SetBalanceLink />}
      {budget && <MonthlyBudgetMeter status={budget} />}
    </>
  );
}

function SetBalanceLink() {
  return (
    <Link
      href="/settings"
      transitionTypes={["swap"]}
      className="mt-1 inline-flex min-h-11 items-center text-sm text-muted-foreground underline underline-offset-4"
    >
      Set the money you have
    </Link>
  );
}

function BalanceMeter({ status }: { status: BalanceStatus }) {
  return (
    <div className="mt-4">
      <Barcode used={status.used} over={status.over} aria-label="Money used this month" />
      <p className="tnum mt-2 text-sm text-muted-foreground">
        {status.over ? (
          <span className="text-destructive">{formatVnd(-status.balance)} below zero</span>
        ) : (
          <>
            You have <span className="text-foreground">{formatVnd(status.balance)}</span>
          </>
        )}
      </p>
      {status.afterPlanned !== undefined && (
        <p className="tnum mt-1 text-sm text-muted-foreground">
          {status.afterPlanned < 0 ? (
            <span className="text-destructive">{formatVnd(-status.afterPlanned)} below zero after planned expenses</span>
          ) : (
            <>
              <span className="text-foreground">{formatVnd(status.afterPlanned)}</span> after planned expenses
            </>
          )}
        </p>
      )}
    </div>
  );
}

function MonthlyBudgetMeter({ status }: { status: BudgetStatus }) {
  return (
    <div className="mt-4">
      <Barcode used={status.used} over={status.over} aria-label="Monthly budget used" />
      <p className="tnum mt-2 text-sm text-muted-foreground">
        {status.over ? (
          <span className="text-destructive">{formatVnd(-status.remaining)} over monthly budget</span>
        ) : (
          <>
            <span className="text-foreground">{formatVnd(status.remaining)}</span> left of {formatVnd(status.budget)} a month
          </>
        )}
      </p>
    </div>
  );
}

function Barcode({ used, over, ...props }: { used: number; over: boolean } & ComponentProps<"div">) {
  return (
    <div role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(used * 100)} className="flex h-11 gap-0.5" {...props}>
      {barcode(used).map((bar, i) => (
        <span
          key={i}
          className={cn(
            "origin-bottom in-data-printing:animate-bar",
            !bar.filled ? "bg-foreground/15" : over ? "bg-destructive" : "bg-foreground",
          )}
          style={{ flexGrow: bar.width, animationDelay: `${40 + i * 6}ms` } as CSSProperties}
        />
      ))}
    </div>
  );
}
