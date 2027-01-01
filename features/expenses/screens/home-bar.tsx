import { getCategories } from "@/features/categories/data";
import { AddExpenseBar } from "../components/add-expense-bar";
import { getShownMonth } from "../data";

export async function HomeBar({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { m } = await searchParams;
  const [{ month, thisMonth, lastMonth, today }, categories] = await Promise.all([getShownMonth(m), getCategories()]);
  return <AddExpenseBar months={{ month, thisMonth, lastMonth }} categories={categories.filter((c) => !c.archived)} today={today} />;
}
