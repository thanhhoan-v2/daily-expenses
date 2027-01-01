import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getCategories } from "@/features/categories/data";
import { monthOf, todayIn } from "@/lib/dates";
import { appTimeZone } from "@/lib/db";
import { ExpenseForm } from "../components/expense-form";
import { getExpense, getNoteSuggestions } from "../data";
import { monthUrl } from "../month-url";

export async function EditExpenseScreen({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connection();
  const [expense, categories, suggestions] = await Promise.all([getExpense(id), getCategories(), getNoteSuggestions()]);
  if (!expense) notFound();

  // Keep an archived category visible when this expense still uses it.
  const choices = categories.filter((c) => !c.archived || c.id === expense.categoryId);

  return (
    <ExpenseForm
      categories={choices}
      suggestions={suggestions}
      saved={expense}
      backHref={monthUrl(monthOf(expense.spentOn), monthOf(todayIn(appTimeZone())))}
      initial={{ id: expense.id, amount: expense.amount, categoryId: expense.categoryId, spentOn: expense.spentOn, note: expense.note ?? "" }}
    />
  );
}
