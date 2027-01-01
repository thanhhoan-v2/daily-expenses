import type { Ym } from "@/lib/dates";

export type PrintedMonth = { month: Ym; total: number; ids: string[] };

export type ReceiptChange = {
  reprint: boolean;
  newMonth: boolean;
  newIds: string[];
  countFrom: number | null;
};

export const NO_CHANGE: ReceiptChange = { reprint: false, newMonth: false, newIds: [], countFrom: null };

export function receiptChange(last: PrintedMonth | null, now: PrintedMonth): ReceiptChange {
  if (!last) return { ...NO_CHANGE, reprint: true };
  if (last.month !== now.month) return { ...NO_CHANGE, newMonth: true };
  const seen = new Set(last.ids);
  return {
    ...NO_CHANGE,
    newIds: now.ids.filter((id) => !seen.has(id)),
    countFrom: last.total === now.total ? null : last.total,
  };
}
