import { getCategories } from "@/features/categories/data";
import { getToday } from "@/lib/today";
import { ExpenseForm } from "../components/expense-form";
import { getNoteSuggestions } from "../data";
import { parseFormStart } from "../keypad";

/** Starts with the amount and day typed on the keypad, when it was opened from there. */
export async function NewExpenseScreen({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const start = parseFormStart(query, await getToday());
  const [all, suggestions] = await Promise.all([getCategories(), getNoteSuggestions()]);
  const categories = all.filter((c) => !c.archived);
  return (
    <ExpenseForm
      // Next.js keeps a closed form, and one opened with another amount must not show the old one.
      key={`${start.amount}-${start.spentOn}`}
      categories={categories}
      suggestions={suggestions}
      backHref="/"
      initial={{ ...start, categoryId: null, note: "" }}
    />
  );
}
