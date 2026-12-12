import { Suspense } from "react";
import { AddExpenseButton } from "@/features/expenses/components/add-expense-button";
import { MonthSkeleton } from "@/features/expenses/components/skeletons";
import { MonthScreen } from "@/features/expenses/screens/month-screen";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <main className="flex-1 pb-32">
        <Suspense fallback={<MonthSkeleton />}>
          <MonthScreen searchParams={searchParams} />
        </Suspense>
      </main>
      <AddExpenseButton />
    </>
  );
}
