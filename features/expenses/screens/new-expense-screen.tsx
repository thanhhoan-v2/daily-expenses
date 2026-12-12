import { connection } from "next/server";
import { getCategories } from "@/features/categories/data";
import { todayIn } from "@/lib/dates";
import { appTimeZone } from "@/lib/db";
import { ExpenseForm } from "../components/expense-form";

export async function NewExpenseScreen() {
  await connection();
  const today = todayIn(appTimeZone());
  const categories = (await getCategories()).filter((c) => !c.archived);
  return (
    <ExpenseForm
      categories={categories}
      today={today}
      backHref="/"
      initial={{ amount: null, categoryId: null, spentOn: today, note: "" }}
    />
  );
}
