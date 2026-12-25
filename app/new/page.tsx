import { Suspense } from "react";
import { FormSkeleton } from "@/features/expenses/components/skeletons";
import { NewExpenseScreen } from "@/features/expenses/screens/new-expense-screen";

export default function NewExpensePage({ searchParams }: PageProps<"/new">) {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <NewExpenseScreen searchParams={searchParams} />
    </Suspense>
  );
}
