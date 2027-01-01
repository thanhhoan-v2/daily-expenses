import { Suspense } from "react";
import { Screen } from "@/components/screen";
import { FormLoading } from "@/features/expenses/components/form-loading";
import { EditExpenseScreen } from "@/features/expenses/screens/edit-expense-screen";

export default function EditExpensePage({ params }: PageProps<"/expense/[id]">) {
  return (
    <Screen>
      <Suspense fallback={<FormLoading title="Edit expense" />}>
        <EditExpenseScreen params={params} />
      </Suspense>
    </Screen>
  );
}
