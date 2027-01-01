import { Suspense } from "react";
import { HomeLoading } from "@/components/register-display";
import { Screen } from "@/components/screen";
import { AddExpenseBar } from "@/features/expenses/components/add-expense-bar";
import { MonthNavProvider } from "@/features/expenses/components/month-nav";
import { HomeMain, RegisterProvider } from "@/features/expenses/components/register";
import { HomeBar } from "@/features/expenses/screens/home-bar";
import { MonthScreen } from "@/features/expenses/screens/month-screen";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <Screen>
      <MonthNavProvider>
        <RegisterProvider>
          <HomeMain>
            <Suspense fallback={<HomeLoading />}>
              <MonthScreen searchParams={searchParams} />
            </Suspense>
          </HomeMain>
          <Suspense fallback={<AddExpenseBar />}>
            <HomeBar searchParams={searchParams} />
          </Suspense>
        </RegisterProvider>
      </MonthNavProvider>
    </Screen>
  );
}
