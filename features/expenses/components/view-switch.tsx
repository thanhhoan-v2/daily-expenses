import Link from "next/link";
import { CalendarDays, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Ym } from "@/lib/dates";
import { monthHref, type MonthView } from "../month-view";

export function ViewSwitch({ month, view }: { month: Ym; view: MonthView }) {
  const other = view === "list" ? "calendar" : "list";
  return (
    <Button asChild variant="outline" size="icon-lg" className="rounded-lg">
      <Link href={monthHref(month, other)} replace aria-label={other === "calendar" ? "Show as calendar" : "Show as list"}>
        {other === "calendar" ? <CalendarDays /> : <List />}
      </Link>
    </Button>
  );
}
