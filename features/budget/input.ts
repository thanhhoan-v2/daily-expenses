import { parseVnd } from "@/lib/money";
import { fail, ok, type Result } from "@/lib/result";
import type { BalanceChange } from "./types";

/** Empty means no monthly budget. */
export function parseBudget(raw: string): Result<number | null> {
  const text = raw.trim();
  if (text === "") return ok(null);
  const amount = parseVnd(text);
  return amount === null ? fail("Enter a budget above 0, or leave it empty for no budget.") : ok(amount);
}

export function parseBalanceChange(raw: { kind: string; amount: string }): Result<BalanceChange> {
  const text = raw.amount.trim();
  const amount = parseVnd(text);
  if (raw.kind === "add") return amount === null ? fail("Enter the amount to add, above 0.") : ok({ kind: "add", amount });
  if (text === "") return ok({ kind: "set", balance: null });
  if (/^0+$/.test(text)) return ok({ kind: "set", balance: 0 });
  return amount === null ? fail("Enter the money you have now, or leave it empty to stop tracking it.") : ok({ kind: "set", balance: amount });
}

/** `moneyIn` is all the money ever put in, `spent` every expense dated up to today. */
export const balanceOf = (moneyIn: number | null, spent: number): number | null => (moneyIn === null ? null : moneyIn - spent);

export function moneyInAfter(change: BalanceChange, moneyIn: number | null, spent: number): number | null {
  if (change.kind === "add") return (moneyIn ?? spent) + change.amount;
  return change.balance === null ? null : change.balance + spent;
}
