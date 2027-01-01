import { Suspense } from "react";
import { ReceiptLoading } from "@/components/receipt";
import { Screen } from "@/components/screen";
import { AddExpenseBar } from "@/features/expenses/components/add-expense-bar";
import { MonthNavProvider } from "@/features/expenses/components/month-nav";
import { HomeBar } from "@/features/expenses/screens/home-bar";
import { MonthScreen } from "@/features/expenses/screens/month-screen";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <Screen>
      <MonthNavProvider>
        <main className="flex flex-col pb-[calc(84px+env(safe-area-inset-bottom,0px))] tall:h-dvh">
          <Suspense fallback={<ReceiptLoading label="Loading your month" />}>
            <MonthScreen searchParams={searchParams} />
          </Suspense>
        </main>
        <Suspense fallback={<AddExpenseBar />}>
          <HomeBar searchParams={searchParams} />
        </Suspense>
      </MonthNavProvider>
    </Screen>
  );
}
