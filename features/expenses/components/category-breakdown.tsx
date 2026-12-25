import { Leader } from "@/components/receipt";
import type { Category } from "@/features/categories/types";
import { formatDigits } from "@/lib/money";
import type { CategoryTotal } from "../summary";

export function CategoryBreakdown({ totals, byId }: { totals: CategoryTotal[]; byId: Map<string, Category> }) {
  return (
    <section aria-label="By category">
      <ul className="flex flex-col gap-2 overflow-y-auto overscroll-contain text-sm tall:max-h-[18dvh]">
        {totals.map((t) => (
          <li key={t.categoryId} className="flex items-baseline">
            <span className="min-w-0 truncate">{byId.get(t.categoryId)?.name ?? "Unknown"}</span>
            <Leader />
            <span className="tnum text-muted-foreground">{Math.round(t.share * 100)}%</span>
            <span className="tnum min-w-[11ch] pl-2 text-right">{formatDigits(t.total)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
