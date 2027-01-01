import { Suspense } from "react";
import { Screen } from "@/components/screen";
import { FormLoading } from "@/features/expenses/components/form-loading";
import { NewExpenseScreen } from "@/features/expenses/screens/new-expense-screen";

export default function NewExpensePage({ searchParams }: PageProps<"/new">) {
  return (
    <Screen>
      <Suspense fallback={<FormLoading title="New expense" />}>
        <NewExpenseScreen searchParams={searchParams} />
      </Suspense>
    </Screen>
  );
}
