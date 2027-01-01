import type { Ym } from "@/lib/dates";

export const monthUrl = (month: Ym, thisMonth: Ym) => (month === thisMonth ? "/" : `/?m=${month}`);
