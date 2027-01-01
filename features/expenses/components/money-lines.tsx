import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatVnd } from "@/lib/money";
import type { BalanceStatus, BudgetStatus } from "../summary";

/** `loading` hides only the budget line: the balance is the same in every month. */
export function MoneyLines({ balance, budget, loading }: { balance: BalanceStatus | null; budget: BudgetStatus | null; loading: boolean }) {
  if (!balance && !budget) return null;
  return (
    <div className="tnum pt-1 text-sm text-muted-foreground">
      {balance &&
        (balance.over ? (
          <Short>{formatVnd(-balance.balance)} below zero</Short>
        ) : (
          <p>
            You have <Amount value={balance.balance} />
          </p>
        ))}
      {balance?.afterPlanned !== undefined &&
        (balance.afterPlanned < 0 ? (
          <Short>{formatVnd(-balance.afterPlanned)} below zero after planned expenses</Short>
        ) : (
          <p>
            <Amount value={balance.afterPlanned} /> after planned expenses
          </p>
        ))}
      {budget &&
        (loading ? (
          <div className="flex h-5 items-center">
            <Skeleton className="h-3.5 w-48 animate-none" />
          </div>
        ) : budget.over ? (
          <Short>{formatVnd(-budget.remaining)} over monthly budget</Short>
        ) : (
          <p>
            <Amount value={budget.remaining} /> left of {formatVnd(budget.budget)} a month
          </p>
        ))}
    </div>
  );
}

const Amount = ({ value }: { value: number }) => <span className="text-foreground">{formatVnd(value)}</span>;

const Short = ({ children }: { children: ReactNode }) => <p className="text-destructive">{children}</p>;
