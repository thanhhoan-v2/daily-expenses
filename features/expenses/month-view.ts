import type { Ym } from "@/lib/dates";

export type MonthView = "list" | "calendar";

export const parseView = (v: unknown): MonthView => (v === "calendar" ? "calendar" : "list");

export const monthHref = (month: Ym, view: MonthView) => `/?m=${month}${view === "calendar" ? "&view=calendar" : ""}`;
