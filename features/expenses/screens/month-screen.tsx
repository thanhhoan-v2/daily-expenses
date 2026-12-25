import { connection } from "next/server";
import { ReceiptRule } from "@/components/receipt";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { getBalance, getBudget } from "@/features/budget/data";
import { getCategories } from "@/features/categories/data";
import { formatMonth, monthOf, parseMonth } from "@/lib/dates";
import { getToday } from "@/lib/today";
import { BudgetMeters } from "../components/budget-meter";
import { CategoryBreakdown } from "../components/category-breakdown";
import { MonthBody } from "../components/month-body";
import { MonthReceipt, MonthTotal } from "../components/month-receipt";
import { ReloadButton } from "../components/reload-button";
import { getMonthExpenses, getPlanned, getSpendRanges } from "../data";
import { getMonthVersion } from "../version";
import { balanceStatus, budgetStatus, groupByDay, lastMonth, sum, totalsByCategory } from "../summary";

/** Home: one month's total, budget, breakdown and days. `m` is YYYY-MM, default this month. */
export async function MonthScreen({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { m } = await searchParams;
  const today = await getToday();
  const thisMonth = monthOf(today);
  const requested = parseMonth(m);
  const planned = await getPlanned(today);
  const last = lastMonth(today, planned);
  const month = requested && requested <= last ? requested : thisMonth;
  // Shortcut writes cannot clear the browser cache, so this month is always fetched live.
  if (month === thisMonth) await connection();

  const [expenses, thisMonthExpenses, categories, budget, balance, ranges, version] = await Promise.all([
    getMonthExpenses(month),
    getMonthExpenses(thisMonth),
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
        canGoNext={month < last}
        today={today}
        days={days}
        byId={byId}
        ranges={ranges}
        version={version}
        summary={
          <>
            <section aria-label="Month summary" className="pt-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm text-muted-foreground">Spent</p>
                  <MonthTotal total={total} />
                </div>
                <ReloadButton month={month} version={version} />
              </div>
              <BudgetMeters balance={balanceStatus(balance, sum(thisMonthExpenses.filter((e) => e.spentOn <= today)), planned)} budget={budgetStatus(total, budget)} />
            </section>
            <ReceiptRule tone="blue" className={total > 0 ? undefined : "mb-0"} />
            {total > 0 && (
              <>
                <CategoryBreakdown totals={totalsByCategory(expenses)} byId={byId} />
                <ReceiptRule tone="amber" className="mb-0" />
              </>
            )}
          </>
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
