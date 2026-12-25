import { Suspense } from "react";
import { ReceiptLoading } from "@/components/receipt";
import { Screen } from "@/components/screen";
import { AddExpenseButton } from "@/features/expenses/components/add-expense-button";
import { MonthScreen } from "@/features/expenses/screens/month-screen";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <Screen>
      <main className="flex flex-col pb-[calc(84px+env(safe-area-inset-bottom,0px))] tall:h-dvh">
        <Suspense fallback={<ReceiptLoading label="Loading your month" />}>
          <MonthScreen searchParams={searchParams} />
        </Suspense>
      </main>
      <AddExpenseButton />
    </Screen>
  );
}
