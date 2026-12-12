import Link from "next/link";
import { connection } from "next/server";
import { Fragment } from "react";
import { ChevronLeft } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { ItemSeparator } from "@/components/ui/item";
import { BudgetForm } from "@/features/budget/components/budget-form";
import { getBudget } from "@/features/budget/data";
import { AddCategory, CategoryRow } from "@/features/categories/components/category-settings";
import { getCategories } from "@/features/categories/data";

export function SettingsHeader() {
  return (
    <PageHeader
      title="Settings"
      leading={
        <Button asChild variant="ghost" size="icon-lg">
          <Link href="/" aria-label="Back">
            <ChevronLeft />
          </Link>
        </Button>
      }
    />
  );
}

export async function SettingsScreen() {
  await connection();
  const [budget, categories] = await Promise.all([getBudget(), getCategories()]);
  const active = categories.filter((c) => !c.archived);
  return (
    <div className="flex flex-col gap-8 pb-16 pt-4">
      <BudgetForm budget={budget} />
      <section aria-labelledby="categories-heading">
        <h2 id="categories-heading" className="px-5 pb-2 text-sm font-medium text-muted-foreground">
          Categories
        </h2>
        <div className="mx-4 overflow-hidden rounded-xl border bg-card">
          {active.map((c) => (
            <Fragment key={c.id}>
              <CategoryRow category={c} />
              <ItemSeparator className="my-0" />
            </Fragment>
          ))}
          <AddCategory />
        </div>
        <p className="px-5 pt-2 text-sm text-muted-foreground">Removing a category keeps it on past expenses.</p>
      </section>
    </div>
  );
}
