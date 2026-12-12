import { connection } from "next/server";
import { getCategories } from "@/features/categories/data";
import { todayIn } from "@/lib/dates";
import { appTimeZone } from "@/lib/db";
import { ExpenseForm } from "../components/expense-form";
import { getNoteSuggestions } from "../data";

export async function NewExpenseScreen() {
  await connection();
  const today = todayIn(appTimeZone());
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
