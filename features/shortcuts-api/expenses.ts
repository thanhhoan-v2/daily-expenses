import "server-only";
import { revalidatePath } from "next/cache";
import { getBalance, getBudget } from "@/features/budget/data";
import { findActiveCategory, getCategories, getDefaultCategory, getDefaultCategoryId } from "@/features/categories/data";
import { getCategoryByNote, getExpense, getLatestExpense, getMonthExpenses } from "@/features/expenses/data";
import type { RawExpense } from "@/features/expenses/input";
import { readExpenseLine } from "@/features/expenses/month-text";
import { createExpense, deleteExpense, updateExpense } from "@/features/expenses/service";
import type { Category } from "@/features/categories/types";
import type { Expense } from "@/features/expenses/types";
import { budgetStatus, sum } from "@/features/expenses/summary";
import { monthOf, parseMonth, todayIn } from "@/lib/dates";
import { appTimeZone } from "@/lib/db";
import { formatVnd, parseShortVnd } from "@/lib/money";
import { fail, ok, type Result } from "@/lib/result";
import { isDefaultChoice } from "./default-choice";
import { failJson, json } from "./http";
import { describeExpense, expenseJson } from "./serialize";

const byIdMap = async () => new Map((await getCategories()).map((c) => [c.id, c]));

/** 45, 45k, 45.000 and 45000đ are the same amount. Unreadable text becomes "", which the service refuses. */
const readAmount = (raw: string | null) => (raw === null ? null : String(parseShortVnd(raw.replace(/\s/g, "")) ?? ""));

/** `category` may be a name (any case) or an id. */
async function resolveCategory(ref: string | null): Promise<Result<string>> {
  if (!ref) return fail("Add category=<name> to the URL.");
  const c = await findActiveCategory(ref);
  if (c) return ok(c.id);
  const names = (await getCategories()).filter((k) => !k.archived).map((k) => k.name);
  return fail(`No category called "${ref}". Use one of: ${names.join(", ") || "(none yet, add one first)"}.`, 404);
}

/** For a new expense: no category, or "Default", means the default one from Settings. A category really called that wins. */
async function resolveNewCategory(raw: string | null): Promise<Result<string>> {
  const ref = raw?.trim() ?? "";
  if (ref && !isDefaultChoice(ref)) return resolveCategory(ref);
  const standard = (ref && (await findActiveCategory(ref))) || (await getDefaultCategory());
  return standard ? ok(standard.id) : fail("Add category=<name> to the URL, or set a default category in Settings.");
}

/** `id` is an expense id, or "last" for the most recently logged one. */
async function resolveExpenseId(ref: string | null): Promise<Result<string>> {
  if (!ref) return fail("Add id=<expense id> or id=last to the URL.");
  if (ref !== "last") return ok(ref);
  const last = await getLatestExpense();
  return last ? ok(last.id) : fail("There are no expenses yet.", 404);
}

/** GET /api/expenses?month=YYYY-MM (default this month). */
export async function listExpenses(request: Request): Promise<Response> {
  const q = new URL(request.url).searchParams;
  const month = parseMonth(q.get("month")) ?? monthOf(todayIn(appTimeZone()));
  const [expenses, byId, budget, balance] = await Promise.all([getMonthExpenses(month), byIdMap(), getBudget(), getBalance()]);
  const total = sum(expenses);
  const status = budgetStatus(total, budget);
  return json({
    ok: true,
    month,
    total,
    totalText: formatVnd(total),
    budget,
    remaining: status?.remaining ?? null,
    balance,
    message: status
      ? `Spent ${formatVnd(total)}, ${status.over ? `${formatVnd(-status.remaining)} over` : `${formatVnd(status.remaining)} left`}`
      : `Spent ${formatVnd(total)}`,
    expenses: expenses.map((e) => expenseJson(e, byId)),
  });
}

/** The new expense in the URL: `text` as one line ("45k phở bò #Em"), or amount, category and note apart. */
async function readNewExpense(q: URLSearchParams): Promise<Result<RawExpense>> {
  const spentOn = q.get("date");
  const text = q.get("text");
  if (text === null) {
    const category = await resolveNewCategory(q.get("category"));
    return category.ok ? ok({ amount: readAmount(q.get("amount")), categoryId: category.data, spentOn, note: q.get("note") }) : category;
  }
  const [categories, guesses, defaultCategoryId] = await Promise.all([getCategories(), getCategoryByNote(), getDefaultCategoryId()]);
  const line = readExpenseLine(text, { categories, guesses, defaultCategoryId });
  if (line.ok) return ok({ amount: String(line.amount), categoryId: line.categoryId, spentOn, note: line.note });
  const names = categories.filter((c) => !c.archived).map((c) => c.name);
  return fail(`${line.message[0].toUpperCase()}${line.message.slice(1)} Categories: ${names.join(", ") || "none yet"}.`);
}

/** Notification text: "Em · phở bò", then the money left and what is left of the month's budget, each only when set. */
async function describeAdded(e: Expense, byId: Map<string, Category>): Promise<string> {
  const [expenses, budget, balance] = await Promise.all([getMonthExpenses(monthOf(e.spentOn)), getBudget(), getBalance()]);
  const status = budgetStatus(sum(expenses), budget);
  const what = [byId.get(e.categoryId)?.name, e.note].filter(Boolean).join(" · ");
  const lines = [what];
  if (balance !== null) lines.push(balance < 0 ? `${formatVnd(-balance)} below zero` : `You have ${formatVnd(balance)}`);
  if (status) lines.push(status.over ? `${formatVnd(-status.remaining)} over budget this month` : `${formatVnd(status.remaining)} left this month`);
  return lines.join("\n");
}

/** GET /api/expenses/{add|get|update|delete}?... */
export async function expenseAction(action: string, request: Request): Promise<Response> {
  const q = new URL(request.url).searchParams;

  switch (action) {
    case "add": {
      const input = await readNewExpense(q);
      if (!input.ok) return failJson(input);
      const res = await createExpense(input.data, todayIn(appTimeZone()));
      if (!res.ok) return failJson(res);
      revalidatePath("/");
      const byId = await byIdMap();
      return json(
        {
          ok: true,
          message: `Added ${describeExpense(res.data, byId)}`,
          title: `Added ${formatVnd(res.data.amount)}`,
          body: await describeAdded(res.data, byId),
          expense: expenseJson(res.data, byId),
        },
        201,
      );
    }
    case "get": {
      const id = await resolveExpenseId(q.get("id"));
      if (!id.ok) return failJson(id);
      const e = await getExpense(id.data);
      if (!e) return failJson(fail("This expense no longer exists.", 404));
      const byId = await byIdMap();
      return json({ ok: true, message: describeExpense(e, byId), expense: expenseJson(e, byId) });
    }
    case "update": {
      const id = await resolveExpenseId(q.get("id"));
      if (!id.ok) return failJson(id);
      let categoryId: string | null = null;
      if (q.get("category") !== null) {
        const category = await resolveCategory(q.get("category"));
        if (!category.ok) return failJson(category);
        categoryId = category.data;
      }
      const res = await updateExpense(id.data, { amount: readAmount(q.get("amount")), categoryId, spentOn: q.get("date"), note: q.get("note") });
      if (!res.ok) return failJson(res);
      revalidatePath("/");
      const byId = await byIdMap();
      return json({ ok: true, message: `Updated to ${describeExpense(res.data, byId)}`, expense: expenseJson(res.data, byId) });
    }
    case "delete": {
      const id = await resolveExpenseId(q.get("id"));
      if (!id.ok) return failJson(id);
      const res = await deleteExpense(id.data);
      if (!res.ok) return failJson(res);
      revalidatePath("/");
      const byId = await byIdMap();
      return json({ ok: true, message: `Deleted ${describeExpense(res.data, byId)}`, expense: expenseJson(res.data, byId) });
    }
    default:
      return failJson(fail(`Unknown action "${action}". Use add, get, update or delete.`, 404));
  }
}
