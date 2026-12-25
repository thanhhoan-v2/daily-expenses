import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Floating add button, bottom-right of the content column, above the home indicator. */
export function AddExpenseButton() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 mx-auto flex max-w-md justify-end pb-[calc(20px+env(safe-area-inset-bottom,0px))] pr-[calc(20px+env(safe-area-inset-right,0px))]">
      <Button asChild size="fab" className="pointer-events-auto">
        <Link href="/new" prefetch={true} aria-label="Add expense">
          <Plus strokeWidth={2} />
        </Link>
      </Button>
    </div>
  );
}
