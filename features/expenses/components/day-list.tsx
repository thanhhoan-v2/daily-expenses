import Link from "next/link";
import { Fragment } from "react";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemSeparator, ItemTitle } from "@/components/ui/item";
import { CategoryIcon } from "@/features/categories/components/category-icon";
import type { Category } from "@/features/categories/types";
import { formatDay, type Ymd } from "@/lib/dates";
import { formatVnd } from "@/lib/money";
import type { DayGroup } from "../summary";

export function DayList({ days, byId, today }: { days: DayGroup[]; byId: Map<string, Category>; today: Ymd }) {
  return (
    <div className="mt-8 flex flex-col gap-6">
      {days.map((d) => (
        <section key={d.day} aria-label={formatDay(d.day, today)}>
          <div className="flex items-baseline justify-between px-5 pb-2 text-sm text-muted-foreground">
            <h2 className="font-medium">{formatDay(d.day, today)}</h2>
            <span className="tnum">{formatVnd(d.total)}</span>
          </div>
          <ItemGroup className="mx-4 w-auto gap-0 overflow-hidden rounded-xl border bg-card">
            {d.items.map((e, i) => {
              const c = byId.get(e.categoryId);
              return (
                <Fragment key={e.id}>
                  {i > 0 && <ItemSeparator className="my-0" />}
                  <Item asChild size="sm" className="rounded-none">
                    <Link href={`/expense/${e.id}`} role="listitem">
                      <ItemMedia variant="tile">
                        <CategoryIcon icon={c?.icon ?? "circle"} />
                      </ItemMedia>
                      <ItemContent className="min-w-0">
                        <ItemTitle className="text-base">{c?.name ?? "Unknown"}</ItemTitle>
                        {e.note && <ItemDescription className="truncate">{e.note}</ItemDescription>}
                      </ItemContent>
                      <ItemActions>
                        <span className="tnum text-base font-medium">{formatVnd(e.amount)}</span>
                      </ItemActions>
                    </Link>
                  </Item>
                </Fragment>
              );
            })}
          </ItemGroup>
        </section>
      ))}
    </div>
  );
}
