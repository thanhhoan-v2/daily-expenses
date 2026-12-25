import { connection } from "next/server";
import { ReceiptRule } from "@/components/receipt";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { getBudget } from "@/features/budget/data";
import { getCategories } from "@/features/categories/data";
import { formatMonth, monthOf, parseMonth } from "@/lib/dates";
import { getToday } from "@/lib/today";
import { BudgetMeter } from "../components/budget-meter";
import { CategoryBreakdown } from "../components/category-breakdown";
import { DayList } from "../components/day-list";
import { MonthCalendar } from "../components/month-calendar";
import { MonthHeader } from "../components/month-header";
import { MonthReceipt, MonthTotal } from "../components/month-receipt";
import { ViewSwitch } from "../components/view-switch";
import { getMonthExpenses } from "../data";
import { parseView } from "../month-view";
import { budgetStatus, groupByDay, sum, totalsByCategory } from "../summary";

/** Home: one month's total, budget, breakdown and days. `m` is YYYY-MM, default this month. */
export async function MonthScreen({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { m, view: rawView } = await searchParams;
  const view = parseView(rawView);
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
    <MonthReceipt key={`${month}-${total}-${expenses.length}`} month={month} total={total} ids={expenses.map((e) => e.id)}>
      <div className="shrink-0">
        <MonthHeader month={month} canGoNext={month < thisMonth} view={view} />
        <section aria-label="Month summary" className="pt-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">Spent</p>
              <MonthTotal total={total} />
            </div>
            <ViewSwitch month={month} view={view} />
          </div>
          <BudgetMeter status={budgetStatus(total, budget)} />
        </section>
        <ReceiptRule tone="blue" className={view === "calendar" ? "mb-0" : undefined} />
        {view === "list" && total > 0 && (
          <>
            <CategoryBreakdown totals={totalsByCategory(expenses)} byId={byId} />
            <ReceiptRule tone="amber" className="mb-0" />
          </>
        )}
      </div>

      {view === "calendar" ? (
        <div className="-mx-4 min-h-0 overflow-y-auto overscroll-contain px-4 pb-6 pt-4">
          <MonthCalendar month={month} days={days} byId={byId} today={today} />
        </div>
      ) : days.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle className="text-base">No expenses in {formatMonth(month)}</EmptyTitle>
            <EmptyDescription>
              {month === thisMonth ? "Tap Add expense to log your first one." : "Nothing was logged this month."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="-mx-4 min-h-0 overflow-y-auto overscroll-contain px-4 pb-6 pt-5">
          <DayList days={days} byId={byId} today={today} />
        </div>
      )}
    </MonthReceipt>
  );
}
