import { connection } from "next/server";
import { ReceiptRule } from "@/components/receipt";
import { BalanceForm } from "@/features/budget/components/balance-form";
import { BudgetForm } from "@/features/budget/components/budget-form";
import { getBalance, getBudget, getMoneyIn } from "@/features/budget/data";
import { AddCategory } from "@/features/categories/components/add-category";
import { CategoryRow } from "@/features/categories/components/category-row";
import { getCategories, getDefaultCategoryId } from "@/features/categories/data";
import { SpendRangesForm } from "@/features/expenses/components/spend-ranges-form";
import { getSpendRanges } from "@/features/expenses/data";

export async function SettingsScreen() {
  await connection();
  const [balance, moneyIn, budget, categories, defaultId, ranges] = await Promise.all([
    getBalance(),
    getMoneyIn(),
    getBudget(),
    getCategories(),
    getDefaultCategoryId(),
    getSpendRanges(),
  ]);
  const active = categories.filter((c) => !c.archived);
  return (
    <div className="animate-fade">
      <BalanceForm balance={balance} moneyIn={moneyIn} />
      <ReceiptRule tone="blue" />
      <BudgetForm budget={budget} />
      <ReceiptRule tone="amber" />
      <section aria-labelledby="colors-heading">
        <h2 id="colors-heading" className="pb-4 text-base font-semibold">
          Day colors
        </h2>
        <SpendRangesForm ranges={ranges} />
      </section>
      <ReceiptRule tone="blue" />
      <section aria-labelledby="categories-heading">
        <h2 id="categories-heading" className="pb-2 text-base font-semibold">
          Categories
        </h2>
        <div className="divide-y divide-dashed">
          {active.map((c) => (
            <CategoryRow key={c.id} category={c} isDefault={c.id === defaultId} />
          ))}
          <AddCategory />
        </div>
        <p className="pt-3 text-sm text-muted-foreground">Removing a category keeps it on past expenses.</p>
      </section>
    </div>
  );
}
