import { connection } from "next/server";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { getBudget } from "@/features/budget/data";
import { getCategories } from "@/features/categories/data";
import { formatMonth, monthOf, parseMonth } from "@/lib/dates";
import { formatVnd } from "@/lib/money";
import { getToday } from "@/lib/today";
import { BudgetMeter } from "../components/budget-meter";
import { CategoryBreakdown } from "../components/category-breakdown";
import { DayList } from "../components/day-list";
import { MonthHeader } from "../components/month-header";
import { getMonthExpenses } from "../data";
import { budgetStatus, groupByDay, sum, totalsByCategory } from "../summary";

/** Home: one month's total, budget, breakdown and days. `m` is YYYY-MM, default this month. */
export async function MonthScreen({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { m } = await searchParams;
  const today = await getToday();
  const thisMonth = monthOf(today);
  const requested = parseMonth(m);
  const month = requested && requested <= thisMonth ? requested : thisMonth;
  // Shortcut writes cannot clear the browser cache, so this month is always fetched live.
  if (month === thisMonth) await connection();

  const [expenses, categories, budget] = await Promise.all([getMonthExpenses(month), getCategories(), getBudget()]);
  const byId = new Map(categories.map((c) => [c.id, c]));
  const total = sum(expenses);
  const days = groupByDay(expenses);

  return (
    <>
      <MonthHeader month={month} canGoNext={month < thisMonth} />
      <section aria-label="Month summary" className="px-5 pt-4">
        <p className="text-sm text-muted-foreground">Spent</p>
        <p className="tnum mt-1 text-[32px] font-semibold leading-tight tracking-tight">{formatVnd(total)}</p>
        <BudgetMeter status={budgetStatus(total, budget)} />
      </section>

      {total > 0 && <CategoryBreakdown totals={totalsByCategory(expenses)} byId={byId} />}

      {days.length === 0 ? (
        <Empty className="mt-8">
          <EmptyHeader>
            <EmptyTitle className="text-base">No expenses in {formatMonth(month)}</EmptyTitle>
            <EmptyDescription>
              {month === thisMonth ? "Tap + to log your first one." : "Nothing was logged this month."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <DayList days={days} byId={byId} today={today} />
      )}
    </>
  );
}
