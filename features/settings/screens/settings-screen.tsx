import { connection } from "next/server";
import { ReceiptRule } from "@/components/receipt";
import { BudgetForm } from "@/features/budget/components/budget-form";
import { getBudget } from "@/features/budget/data";
import { AddCategory } from "@/features/categories/components/add-category";
import { CategoryRow } from "@/features/categories/components/category-row";
import { getCategories, getDefaultCategoryId } from "@/features/categories/data";

export async function SettingsScreen() {
  await connection();
  const [budget, categories, defaultId] = await Promise.all([getBudget(), getCategories(), getDefaultCategoryId()]);
  const active = categories.filter((c) => !c.archived);
  return (
    <div className="animate-appear">
      <BudgetForm budget={budget} />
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
