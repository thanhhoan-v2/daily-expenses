import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getSpentBy } from "@/features/expenses/data";
import { db } from "@/lib/db";
import { getToday } from "@/lib/today";
import { balanceOf } from "./input";

export const BUDGET_TAG = "budget";

export async function loadMoney(): Promise<{ monthlyBudget: number | null; moneyIn: number | null }> {
  const { data, error } = await db().from("settings").select("monthly_budget, money_in").eq("id", 1).maybeSingle();
  if (error) throw new Error(`Load budget: ${error.message}`);
  const row = data as { monthly_budget: unknown; money_in: unknown } | null;
  const budget = row?.monthly_budget;
  const moneyIn = row?.money_in;
  return {
    monthlyBudget: typeof budget === "number" && budget > 0 ? budget : null,
    moneyIn: typeof moneyIn === "number" ? moneyIn : null,
  };
}

async function getMoney() {
  "use cache";
  cacheTag(BUDGET_TAG);
  cacheLife("hours");
  return loadMoney();
}

export const getBudget = async (): Promise<number | null> => (await getMoney()).monthlyBudget;

export const getMoneyIn = async (): Promise<number | null> => (await getMoney()).moneyIn;

export async function getBalance(): Promise<number | null> {
  const [{ moneyIn }, spent] = await Promise.all([getMoney(), getSpentBy(await getToday())]);
  return balanceOf(moneyIn, spent);
}
