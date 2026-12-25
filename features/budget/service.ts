import "server-only";
import { revalidateTag } from "next/cache";
import { loadSpentBy } from "@/features/expenses/data";
import { todayIn } from "@/lib/dates";
import { appTimeZone, db } from "@/lib/db";
import { fail, NETWORK_ERROR, ok, type Result } from "@/lib/result";
import { BUDGET_TAG, loadMoney } from "./data";
import { moneyInAfter, parseBalanceChange, parseBudget } from "./input";

async function save(row: { monthly_budget: number | null } | { money_in: number | null }): Promise<Result<null>> {
  const { error } = await db().from("settings").upsert({ id: 1, ...row });
  if (error) {
    console.error("save settings", error);
    return fail(NETWORK_ERROR, 500);
  }
  revalidateTag(BUDGET_TAG, { expire: 0 });
  return ok(null);
}

export async function setBudget(raw: string): Promise<Result<null>> {
  const budget = parseBudget(raw);
  return budget.ok ? save({ monthly_budget: budget.data }) : budget;
}

export async function changeBalance(raw: { kind: string; amount: string }): Promise<Result<null>> {
  const change = parseBalanceChange(raw);
  if (!change.ok) return change;
  let moneyIn: number | null;
  try {
    const [money, spent] = await Promise.all([loadMoney(), loadSpentBy(todayIn(appTimeZone()))]);
    moneyIn = moneyInAfter(change.data, money.moneyIn, spent);
  } catch (error) {
    console.error("changeBalance", error);
    return fail(NETWORK_ERROR, 500);
  }
  return save({ money_in: moneyIn });
}
