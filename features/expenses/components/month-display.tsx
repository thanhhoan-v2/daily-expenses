"use client";

import { DotMatrix } from "@/components/dot-matrix";
import { RegisterDisplay } from "@/components/register-display";
import type { Category } from "@/features/categories/types";
import { formatDay, formatMonth, type Ym, type Ymd } from "@/lib/dates";
import { formatVnd } from "@/lib/money";
import { sum, type BalanceStatus, type CategoryTotal, type DayGroup } from "../summary";
import { useOpeningMonth } from "./month-nav";
import { useCountFrom } from "./month-receipt";
import { useRegister, useShownDays } from "./register";

export function MonthDisplay({
  month,
  today,
  days,
  total,
  categoryTotals,
  byId,
  balance,
}: {
  month: Ym;
  today: Ymd;
  days: DayGroup[];
  total: number;
  categoryTotals: CategoryTotal[];
  byId: Map<string, Category>;
  balance: BalanceStatus | null;
}) {
  const opening = useOpeningMonth(month);
  const { adding, digits } = useRegister();
  const { day, categoryId, shown } = useShownDays(month, days, categoryTotals);
  const countFrom = useCountFrom();

  if (adding) {
    const amount = Number(digits);
    return (
      <RegisterDisplay label={digits ? "Tap a category to save" : "Type the amount, in thousands"} aside={day ? formatDay(day, today, false) : "Today"}>
        <DotMatrix key="amount" value={amount} />
        <output className="sr-only">{formatVnd(amount)}</output>
      </RegisterDisplay>
    );
  }

  const monthName = formatMonth(opening ?? month).split(" ")[0];
  if (opening) {
    return (
      <RegisterDisplay label={`Spent in ${monthName}`} loading>
        <DotMatrix key="loading" value={null} />
      </RegisterDisplay>
    );
  }

  const filters = [day && formatDay(day, today, false), categoryId && (byId.get(categoryId)?.name ?? "Unknown")].filter(Boolean);
  const value = filters.length > 0 ? sum(shown.map((d) => ({ amount: d.total }))) : total;
  return (
    <RegisterDisplay label={filters.join(", ") || `Spent in ${monthName}`} aside={filters.length === 0 && balance && <Balance balance={balance} />}>
      <DotMatrix key="total" value={value} from={filters.length > 0 ? null : countFrom} />
      <span className="sr-only">{formatVnd(value)}</span>
    </RegisterDisplay>
  );
}

function Balance({ balance: { balance, over } }: { balance: BalanceStatus }) {
  if (over) return <span className="text-display-destructive">{formatVnd(-balance)} below zero</span>;
  return (
    <>
      You have <span className="text-display-foreground">{formatVnd(balance)}</span>
    </>
  );
}
