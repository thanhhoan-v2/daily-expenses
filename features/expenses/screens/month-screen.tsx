import { connection } from "next/server";
import { ReceiptRule } from "@/components/receipt";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { getBalance, getBudget } from "@/features/budget/data";
import { getCategories } from "@/features/categories/data";
import { formatMonth } from "@/lib/dates";
import { CategoryBreakdown } from "../components/category-breakdown";
import { MoneyLines } from "../components/money-lines";
import { MonthBody } from "../components/month-body";
import { MonthReceipt, MonthTotal } from "../components/month-receipt";
import { ReloadButton } from "../components/reload-button";
import { getMonthExpenses, getPlanned, getShownMonth, getSpendRanges } from "../data";
import { getMonthVersion } from "../version";
import { balanceStatus, budgetStatus, groupByDay, sum, totalsByCategory } from "../summary";

/** Home: one month's total, budget, breakdown and days. `m` is YYYY-MM, default this month. */
export async function MonthScreen({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { m } = await searchParams;
  const { month, thisMonth, today } = await getShownMonth(m);
  // Shortcut writes cannot clear the browser cache, so this month is always fetched live.
  if (month === thisMonth) await connection();

  const [planned, expenses, categories, budget, balance, ranges, version] = await Promise.all([
    getPlanned(today),
    getMonthExpenses(month),
    getCategories(),
    getBudget(),
    getBalance(),
    getSpendRanges(),
    getMonthVersion(month),
  ]);
  const byId = new Map(categories.map((c) => [c.id, c]));
  const total = sum(expenses);
  const days = groupByDay(expenses);

  return (
    <MonthReceipt key={`${month}-${total}-${expenses.length}`} month={month} total={total} ids={expenses.map((e) => e.id)}>
      <MonthBody
        month={month}
        today={today}
        days={days}
        byId={byId}
        ranges={ranges}
        version={version}
        totals={
          <>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">Spent</p>
                <MonthTotal total={total} />
              </div>
              <ReloadButton month={month} version={version} />
            </div>
            <MoneyLines balance={balanceStatus(balance, planned)} budget={budgetStatus(total, budget)} />
          </>
        }
        breakdown={
          total > 0 ? (
            <>
              <CategoryBreakdown totals={totalsByCategory(expenses)} byId={byId} />
              <ReceiptRule tone="amber" className="mb-0 roomy:mt-3" />
            </>
          ) : null
        }
        empty={
          <Empty>
            <EmptyHeader>
              <EmptyTitle className="text-base">No expenses in {formatMonth(month)}</EmptyTitle>
              <EmptyDescription>
                {month === thisMonth ? "Tap Add expense to log your first one." : "Nothing was logged this month."}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      />
    </MonthReceipt>
  );
}
