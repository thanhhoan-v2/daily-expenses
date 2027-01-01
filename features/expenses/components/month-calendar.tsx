"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { formatDay, monthGrid, type Ym, type Ymd } from "@/lib/dates";
import { formatCompactVnd, formatVnd } from "@/lib/money";
import { cn } from "@/lib/utils";
import { rangeLabels, spendColor, type DayGroup, type SpendRange } from "../summary";
import { PenRing } from "./pen-ring";
import { spendStyle } from "./spend-style";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function MonthCalendar({
  month,
  days,
  today,
  ranges,
  picked,
  onPick,
}: {
  month: Ym;
  days: DayGroup[];
  today: Ymd;
  ranges: SpendRange[];
  picked: Ymd | null;
  onPick: (day: Ymd | null) => void;
}) {
  const totals = new Map(days.map((d) => [d.day, d.total]));
  const grid = monthGrid(month);
  const sixWeeks = grid.blanks + grid.days.length > 35;

  return (
    <div>
      <div aria-hidden className="grid grid-cols-7 gap-1 pb-1.5 text-center text-xs text-muted-foreground">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <ToggleGroup
        type="single"
        variant="pen"
        size="day"
        value={picked ?? ""}
        onValueChange={(v) => onPick(v || null)}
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
              className={cn(
                sixWeeks && "h-9",
                !total && "border-transparent",
                day === today && "border-foreground",
              )}
            >
              <span className={cn(day === today && "font-semibold")}>{i + 1}</span>
              {total && (
                <span
                  style={spendStyle(spendColor(total, ranges))}
                  className="tnum self-end font-semibold tracking-tighter text-spend group-data-new-month/receipt:animate-fade"
                >
                  {formatCompactVnd(total)}
                </span>
              )}
              {day === picked && <PenRing />}
            </ToggleGroupItem>
          );
        })}
      </ToggleGroup>
      <p aria-hidden className="flex flex-wrap justify-between gap-x-3 gap-y-1 pt-2 text-[11px] font-semibold">
        {rangeLabels(ranges).map((label, i) => (
          <span key={label} style={spendStyle(ranges[i].color)} className="text-spend">
            {label}
          </span>
        ))}
      </p>
    </div>
  );
}
