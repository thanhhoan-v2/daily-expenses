import { MAX_DIGITS } from "@/hooks/use-vnd-digits";
import { isYmd, type Ymd } from "@/lib/dates";
import { parseVnd } from "@/lib/money";

export const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0", "del"];

/** `digits` is thousands of dong as typed, without leading zeros. */
export function typeKey(digits: string, key: string): string {
  if (key === "del") return digits.slice(0, -1);
  return (digits + key).replace(/^0+/, "").slice(0, MAX_DIGITS);
}

export const formUrl = (digits: string, day: Ymd | null) => {
  const query = new URLSearchParams({ ...(digits && { amount: digits }), ...(day && { on: day }) }).toString();
  return query ? `/new?${query}` : "/new";
};

export function parseFormStart(query: Record<string, string | string[] | undefined>, today: Ymd): { amount: number | null; spentOn: Ymd } {
  return {
    amount: typeof query.amount === "string" ? parseVnd(query.amount) : null,
    spentOn: isYmd(query.on) ? query.on : today,
  };
}
