import Link from "next/link";
import { Button } from "@/components/ui/button";

export function AddExpenseButton() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-md bg-background px-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))] pt-3">
      <Button asChild size="lg" className="w-full">
        <Link href="/new" prefetch={true} transitionTypes={["sheet-open"]}>
          Add expense
        </Link>
      </Button>
    </div>
  );
}
