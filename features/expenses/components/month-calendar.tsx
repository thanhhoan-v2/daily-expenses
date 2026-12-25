"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { formatDay, monthGrid, type Ym, type Ymd } from "@/lib/dates";
import { formatCompactVnd, formatVnd } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { DayGroup } from "../summary";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function MonthCalendar({
  month,
  days,
  today,
  picked,
  onPick,
}: {
  month: Ym;
  days: DayGroup[];
  today: Ymd;
  picked: Ymd | null;
  onPick: (day: Ymd) => void;
}) {
  const totals = new Map(days.map((d) => [d.day, d.total]));
  const grid = monthGrid(month);

  return (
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
        onValueChange={(v) => v && onPick(v)}
        aria-label="Days"
        className="grid w-full grid-cols-7 gap-1"
      >
        {grid.days.map((day, i) => {
          const total = totals.get(day);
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
  );
}
