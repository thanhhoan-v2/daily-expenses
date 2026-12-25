import type { Category } from "@/features/categories/types";
import type { Expense } from "@/features/expenses/types";
import { formatShortVnd, formatVnd } from "@/lib/money";

/** API shape of an expense. `amountText` and `message` are ready for a Shortcuts notification. */
export function expenseJson(e: Expense, byId: Map<string, Category>) {
  return {
    id: e.id,
    amount: e.amount,
    amountText: formatVnd(e.amount),
    category: byId.get(e.categoryId)?.name ?? null,
    categoryId: e.categoryId,
    note: e.note,
    date: e.spentOn,
  };
}

export const categoryJson = (c: Category) => ({ id: c.id, name: c.name, icon: c.icon });

export function describeExpense(e: Expense, byId: Map<string, Category>): string {
  const name = byId.get(e.categoryId)?.name;
  return name ? `${formatShortVnd(e.amount)} ${name}` : formatShortVnd(e.amount);
}
