import { connection } from "next/server";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { getBalance, getBudget } from "@/features/budget/data";
import { getCategories } from "@/features/categories/data";
import { formatMonth } from "@/lib/dates";
import { MonthBody } from "../components/month-body";
import { MonthDisplay } from "../components/month-display";
import { MonthReceipt } from "../components/month-receipt";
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
  const categoryTotals = totalsByCategory(expenses);
  const money = balanceStatus(balance, planned);

  return (
    <MonthReceipt
      key={`${month}-${total}-${expenses.length}`}
      month={month}
      total={total}
      ids={expenses.map((e) => e.id)}
      display={<MonthDisplay month={month} today={today} days={days} total={total} categoryTotals={categoryTotals} byId={byId} balance={money} />}
    >
      <MonthBody
        month={month}
        today={today}
        days={days}
        byId={byId}
        ranges={ranges}
        version={version}
        balance={money}
        budget={budgetStatus(total, budget)}
        categoryTotals={categoryTotals}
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
