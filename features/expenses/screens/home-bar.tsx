import { AddExpenseBar } from "../components/add-expense-bar";
import { getShownMonth } from "../data";

export async function HomeBar({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { m } = await searchParams;
  const { month, thisMonth, lastMonth } = await getShownMonth(m);
  return <AddExpenseBar months={{ month, thisMonth, lastMonth }} />;
}
