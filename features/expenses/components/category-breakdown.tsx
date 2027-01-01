import { Leader } from "@/components/receipt";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Category } from "@/features/categories/types";
import { formatVnd } from "@/lib/money";
import { cn } from "@/lib/utils";
import { budgetStatus, type CategoryTotal } from "../summary";

export function CategoryBreakdown({
  totals,
  byId,
  picked,
  onPick,
}: {
  totals: CategoryTotal[];
  byId: Map<string, Category>;
  picked: string | null;
  onPick: (categoryId: string | null) => void;
}) {
  return (
    <section aria-label="By category">
      <ToggleGroup
        type="single"
        variant="line"
        size="line"
        orientation="vertical"
        value={picked ?? ""}
        onValueChange={(v) => onPick(v || null)}
        aria-label="Show one category"
        className="-mx-2 flex w-auto flex-col items-stretch gap-0 roomy:max-h-[11dvh] roomy:scroll-fade roomy:scroll-fade-10 roomy:overflow-y-auto"
      >
        {totals.map((t) => {
          const category = byId.get(t.categoryId);
          return (
            <ToggleGroupItem key={t.categoryId} value={t.categoryId}>
              <span className="flex items-baseline">
                <span className="min-w-0 truncate">{category?.name ?? "Unknown"}</span>
                <Leader />
                <span className="tnum text-muted-foreground group-data-[state=on]/toggle:text-inherit">{Math.round(t.share * 100)}%</span>
                <span className="tnum min-w-[8ch] pl-2 text-right">{formatVnd(t.total)}</span>
              </span>
              <CategoryBudget total={t.total} budget={category?.monthlyBudget ?? null} />
            </ToggleGroupItem>
          );
        })}
      </ToggleGroup>
    </section>
  );
}

function CategoryBudget({ total, budget }: { total: number; budget: number | null }) {
  const status = budgetStatus(total, budget);
  if (!status || budget === null) return null;
  return (
    <span
      className={cn(
        "tnum truncate text-[13px] group-data-[state=on]/toggle:text-inherit",
        status.over ? "text-destructive" : "text-muted-foreground",
      )}
    >
      {status.over ? `${formatVnd(-status.remaining)} over budget` : `${formatVnd(status.remaining)} left of ${formatVnd(budget)}`}
    </span>
  );
}
