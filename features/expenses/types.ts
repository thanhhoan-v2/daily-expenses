import type { Ymd } from "@/lib/dates";

export type Expense = {
  id: string;
  amount: number;
  categoryId: string;
  note: string | null;
  spentOn: Ymd;
  createdAt: string;
};
