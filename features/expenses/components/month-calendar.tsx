"use client";

import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Category } from "@/features/categories/types";
import { formatDay, monthGrid, monthOf, type Ym, type Ymd } from "@/lib/dates";
import { formatCompactVnd, formatVnd } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { DayGroup } from "../summary";
import { DayList } from "./day-list";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function MonthCalendar({ month, days, byId, today }: { month: Ym; days: DayGroup[]; byId: Map<string, Category>; today: Ymd }) {
  const [picked, setPicked] = useState<Ymd | null>(month === monthOf(today) ? today : (days[0]?.day ?? null));
  const byDay = new Map(days.map((d) => [d.day, d]));
  const grid = monthGrid(month);
  const shown = picked ? byDay.get(picked) : undefined;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <div aria-hidden className="grid grid-cols-7 gap-1 pb-1.5 text-center text-xs text-muted-foreground">
          {WEEKDAYS.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <ToggleGroup
          type="single"
          variant="tile"
          size="day"
          value={picked ?? ""}
          onValueChange={(v) => v && setPicked(v)}
          aria-label="Days"
          className="grid w-full grid-cols-7 gap-1"
        >
          {grid.days.map((day, i) => {
            const total = byDay.get(day)?.total;
            return (
              <ToggleGroupItem
                key={day}
                value={day}
                aria-label={`${formatDay(day, today)}, ${total ? formatVnd(total) : "nothing spent"}`}
                style={i === 0 ? { gridColumnStart: grid.blanks + 1 } : undefined}
                className={cn(day === today && "border-foreground")}
              >
                <span className={cn(day === today && "font-semibold")}>{i + 1}</span>
                {total && <span className="tnum self-end font-semibold tracking-tighter in-data-[state=off]:text-foreground">{formatCompactVnd(total)}</span>}
              </ToggleGroupItem>
            );
          })}
        </ToggleGroup>
      </div>
      {shown ? (
        <DayList days={[shown]} byId={byId} today={today} />
      ) : (
        picked && <p className="text-sm text-muted-foreground">{formatDay(picked, today)}: nothing spent</p>
      )}
    </div>
  );
}
