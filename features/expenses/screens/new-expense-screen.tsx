import { getCategories } from "@/features/categories/data";
import { getToday } from "@/lib/today";
import { ExpenseForm } from "../components/expense-form";
import { getNoteSuggestions } from "../data";

export async function NewExpenseScreen({ searchParams }: { searchParams: Promise<unknown> }) {
  // Unlike connection(), this keeps the build off the database but still lets a link preload the form.
  await searchParams;
  const today = await getToday();
  const [all, suggestions] = await Promise.all([getCategories(), getNoteSuggestions()]);
  const categories = all.filter((c) => !c.archived);
  return (
    <ExpenseForm
      categories={categories}
      suggestions={suggestions}
      today={today}
      backHref="/"
      initial={{ amount: null, categoryId: null, spentOn: today, note: "" }}
    />
  );
}
