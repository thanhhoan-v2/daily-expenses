import { Suspense } from "react";
import { Screen } from "@/components/screen";
import { MonthTextLoading } from "@/features/expenses/components/month-text-loading";
import { MonthTextScreen } from "@/features/expenses/screens/month-text-screen";

export default function MonthTextPage({ searchParams }: PageProps<"/edit">) {
  return (
    <Screen>
      <Suspense fallback={<MonthTextLoading />}>
        <MonthTextScreen searchParams={searchParams} />
      </Suspense>
    </Screen>
  );
}
