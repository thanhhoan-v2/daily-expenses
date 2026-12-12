import { Suspense } from "react";
import { FormSkeleton } from "@/features/expenses/components/skeletons";
import { EditExpenseScreen } from "@/features/expenses/screens/edit-expense-screen";

export default function EditExpensePage({ params }: PageProps<"/expense/[id]">) {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <EditExpenseScreen params={params} />
    </Suspense>
  );
}
