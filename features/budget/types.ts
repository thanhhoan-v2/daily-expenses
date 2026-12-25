/** The total budget is an amount of its own, or whatever the category budgets add up to. */
export type BudgetSource = "amount" | "categories";

export type BudgetSettings = { source: BudgetSource; amount: number | null };
