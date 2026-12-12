import { formatVnd } from "@/lib/money";
import type { Category } from "@/features/categories/types";
import type { CategoryTotal } from "../summary";

// Rank decides the shade (tokens --chart-1..5), so the bar and the rows match without a hue per category.
const SHADES = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];
const shade = (i: number) => SHADES[Math.min(i, SHADES.length - 1)];

export function CategoryBreakdown({ totals, byId }: { totals: CategoryTotal[]; byId: Map<string, Category> }) {
  return (
    <section aria-label="By category" className="mt-8 px-5">
      <div aria-hidden className="flex h-2 gap-0.5 overflow-hidden rounded-full">
        {totals.map((t, i) => (
          <div key={t.categoryId} className={`h-full ${shade(i)}`} style={{ flexGrow: t.total }} />
        ))}
      </div>
      <ul className="mt-4 flex flex-col gap-2.5">
        {totals.map((t, i) => (
          <li key={t.categoryId} className="flex items-center gap-2.5 text-sm">
            <span aria-hidden className={`size-2 shrink-0 rounded-full ${shade(i)}`} />
            <span className="min-w-0 flex-1 truncate">{byId.get(t.categoryId)?.name ?? "Unknown"}</span>
            <span className="tnum w-10 text-right text-muted-foreground">{Math.round(t.share * 100)}%</span>
            <span className="tnum w-28 text-right font-medium">{formatVnd(t.total)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
