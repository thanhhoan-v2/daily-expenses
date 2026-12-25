import type { Ym } from "@/lib/dates";

export type PrintedMonth = { month: Ym; total: number; ids: string[] };

export type ReceiptChange = {
  reprint: boolean;
  newIds: string[];
  countFrom: number | null;
};

export const NO_CHANGE: ReceiptChange = { reprint: false, newIds: [], countFrom: null };
export function receiptChange(last: PrintedMonth | null, now: PrintedMonth): ReceiptChange {
  if (!last || last.month !== now.month) return { ...NO_CHANGE, reprint: true };
  const seen = new Set(last.ids);
  return {
    reprint: false,
    newIds: now.ids.filter((id) => !seen.has(id)),
    countFrom: last.total === now.total ? null : last.total,
  };
}
