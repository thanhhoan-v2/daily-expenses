import Link from "next/link";
import { ChevronLeft, ChevronRight, Settings } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { formatMonth, shiftMonth, type Ym } from "@/lib/dates";

export function MonthHeader({ month, canGoNext }: { month: Ym; canGoNext: boolean }) {
  return (
    <PageHeader
      leading={
        <Button asChild variant="ghost" size="icon-lg">
          <Link href={`/?m=${shiftMonth(month, -1)}`} prefetch={true} aria-label="Previous month">
            <ChevronLeft />
          </Link>
        </Button>
      }
      title={
        <span className="flex items-center justify-center gap-1">
          {formatMonth(month)}
          {canGoNext && (
            <Button asChild variant="ghost" size="icon-lg">
              <Link href={`/?m=${shiftMonth(month, 1)}`} aria-label="Next month">
                <ChevronRight />
              </Link>
            </Button>
          )}
        </span>
      }
      trailing={
        <Button asChild variant="ghost" size="icon-lg">
          <Link href="/settings" aria-label="Settings">
            <Settings />
          </Link>
        </Button>
      }
    />
  );
}
