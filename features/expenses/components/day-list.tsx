import { IntentLink } from "@/components/intent-link";
import { Leader } from "@/components/receipt";
import { CategoryIcon } from "@/features/categories/components/category-icon";
import type { Category } from "@/features/categories/types";
import { formatDay, type Ymd } from "@/lib/dates";
import { formatVnd } from "@/lib/money";
import { spendColor, type DayGroup, type SpendRange } from "../summary";
import type { Expense } from "../types";
import { PrintedLine } from "./month-receipt";
import { spendStyle } from "./spend-style";

export function DayList({
  days,
  byId,
  today,
  ranges,
}: {
  days: DayGroup[];
  byId: Map<string, Category>;
  today: Ymd;
  ranges: SpendRange[];
}) {
  return (
    <div className="flex flex-col gap-5">
      {days.map((d) => (
        <section key={d.day} aria-label={formatDay(d.day, today)}>
          <div className="flex items-baseline justify-between text-base font-semibold">
            <h2>{formatDay(d.day, today, false)}</h2>
            <span style={spendStyle(spendColor(d.total, ranges))} className="tnum text-spend">{formatVnd(d.total)}</span>
          </div>
          <ul className="mt-1">
            {d.items.map((e) => (
              <PrintedLine key={e.id} id={e.id}>
                <ExpenseLine expense={e} category={byId.get(e.categoryId)} />
              </PrintedLine>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function ExpenseLine({ expense, category }: { expense: Expense; category: Category | undefined }) {
  const categoryName = category?.name ?? "Unknown";
  return (
    <IntentLink
      href={`/expense/${expense.id}`}
      transitionTypes={["sheet-open"]}
      className="-mx-2 flex min-h-12 items-center gap-3 rounded-lg px-2 py-1.5 outline-none transition-colors duration-200 active:duration-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-muted has-[[data-pending]]:bg-muted [&_svg]:size-[18px] [&_svg]:shrink-0"
    >
      <CategoryIcon icon={category?.icon ?? "circle"} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline text-[15px]">
          <span className="min-w-0 truncate">{expense.note || categoryName}</span>
          <Leader />
          <span className="tnum">{formatVnd(expense.amount)}</span>
        </span>
        {expense.note && <span className="block truncate text-[13px] text-muted-foreground">{categoryName}</span>}
      </span>
    </IntentLink>
  );
}
