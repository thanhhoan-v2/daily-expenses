import { connection } from "next/server";
import { getCategories, getDefaultCategoryId } from "@/features/categories/data";
import { monthOf, parseMonth, todayIn } from "@/lib/dates";
import { appTimeZone } from "@/lib/db";
import { MonthTextForm } from "../components/month-text-form";
import { getCategoryByNote, getLastMonth, getMonthExpenses } from "../data";

/** One month as editable text. `m` is YYYY-MM, default this month. */
export async function MonthTextScreen({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { m } = await searchParams;
  await connection();
  const today = todayIn(appTimeZone());
  const requested = parseMonth(m);
  const month = requested && requested <= (await getLastMonth(today)) ? requested : monthOf(today);
  const [expenses, categories, guesses, defaultCategoryId] = await Promise.all([
    getMonthExpenses(month),
    getCategories(),
    getCategoryByNote(),
    getDefaultCategoryId(),
  ]);

  return <MonthTextForm key={JSON.stringify([today, month, expenses])} context={{ month, today, expenses, categories, guesses, defaultCategoryId }} />;
}
