import { Leader } from "@/components/receipt";
import type { Category } from "@/features/categories/types";
import { formatVnd } from "@/lib/money";
import { cn } from "@/lib/utils";
import { budgetStatus, type CategoryTotal } from "../summary";

export function CategoryBreakdown({ totals, byId }: { totals: CategoryTotal[]; byId: Map<string, Category> }) {
  return (
    <section aria-label="By category">
      <ul className="flex flex-col gap-2 scroll-fade scroll-fade-10 overflow-y-auto overscroll-contain text-sm tall:max-h-[20dvh] in-data-calendar-pinned:max-h-none in-data-calendar-pinned:overflow-visible roomy:in-data-calendar-pinned:max-h-[11dvh] roomy:in-data-calendar-pinned:overflow-y-auto">
        {totals.map((t) => {
          const category = byId.get(t.categoryId);
          return (
            <li key={t.categoryId}>
              <div className="flex items-baseline">
                <span className="min-w-0 truncate">{category?.name ?? "Unknown"}</span>
                <Leader />
                <span className="tnum text-muted-foreground">{Math.round(t.share * 100)}%</span>
                <span className="tnum min-w-[8ch] pl-2 text-right">{formatVnd(t.total)}</span>
              </div>
              <CategoryBudget total={t.total} budget={category?.monthlyBudget ?? null} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function CategoryBudget({ total, budget }: { total: number; budget: number | null }) {
  const status = budgetStatus(total, budget);
  if (!status || budget === null) return null;
  return (
    <p className={cn("tnum truncate text-[13px]", status.over ? "text-destructive" : "text-muted-foreground")}>
      {status.over ? `${formatVnd(-status.remaining)} over budget` : `${formatVnd(status.remaining)} left of ${formatVnd(budget)}`}
    </p>
  );
}
