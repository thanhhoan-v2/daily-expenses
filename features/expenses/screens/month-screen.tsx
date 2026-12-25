import { connection } from "next/server";
import { ReceiptRule } from "@/components/receipt";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { getBudget } from "@/features/budget/data";
import { getCategories } from "@/features/categories/data";
import { formatMonth, monthOf, parseMonth } from "@/lib/dates";
import { getToday } from "@/lib/today";
import { BudgetMeter } from "../components/budget-meter";
import { CategoryBreakdown } from "../components/category-breakdown";
import { MonthBody } from "../components/month-body";
import { MonthReceipt, MonthTotal } from "../components/month-receipt";
import { getMonthExpenses, getSpendLimits } from "../data";
import { DEFAULT_SPEND_LIMITS, budgetStatus, groupByDay, sum, totalsByCategory } from "../summary";

/** Home: one month's total, budget, breakdown and days. `m` is YYYY-MM, default this month. */
export async function MonthScreen({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { m } = await searchParams;
  const today = await getToday();
  const thisMonth = monthOf(today);
  const requested = parseMonth(m);
  const month = requested && requested <= thisMonth ? requested : thisMonth;
  // Shortcut writes cannot clear the browser cache, so this month is always fetched live.
  if (month === thisMonth) await connection();

  const [expenses, categories, budget, limits] = await Promise.all([getMonthExpenses(month), getCategories(), getBudget(), getSpendLimits()]);
  const byId = new Map(categories.map((c) => [c.id, c]));
  const total = sum(expenses);
  const days = groupByDay(expenses);

  return (
    <MonthReceipt key={`${month}-${total}-${expenses.length}`} month={month} total={total} ids={expenses.map((e) => e.id)}>
      <MonthBody
        month={month}
        canGoNext={month < thisMonth}
        today={today}
        days={days}
        byId={byId}
        limits={limits ?? DEFAULT_SPEND_LIMITS}
        summary={
          <>
            <section aria-label="Month summary" className="pt-3">
              <p className="text-sm text-muted-foreground">Spent</p>
              <MonthTotal total={total} />
              <BudgetMeter status={budgetStatus(total, budget)} />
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
