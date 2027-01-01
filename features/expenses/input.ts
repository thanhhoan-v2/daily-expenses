import { isYmd, type Ymd } from "@/lib/dates";
import { isUuid } from "@/lib/ids";
import { parseVnd } from "@/lib/money";
import { fail, ok, type Result } from "@/lib/result";
import type { SpendRange } from "./summary";
import type { Expense } from "./types";

export type ExpenseInput = { amount: number; categoryId: string; spentOn: Ymd; note: string | null };

/** Raw strings from a form or URL query. null/undefined = not given. */
export type RawExpense = {
  amount?: string | null;
  categoryId?: string | null;
  spentOn?: string | null;
  note?: string | null;
};

/** Expenses to write, each with its id, and ids to delete. New ones get their id in the browser, so a retry can't add them twice. */
export type RawMonthEdit = { save: (RawExpense & { id: string })[]; remove: string[] };
export type MonthEdit = { save: (ExpenseInput & { id: string })[]; remove: string[] };

const MAX_NOTE = 200;

/** A new expense. The date defaults to today; an empty note is stored as null. */
export function parseNewExpense(raw: RawExpense, today: Ymd): Result<ExpenseInput> {
  const amount = parseAmount(raw.amount ?? "");
  if (!amount.ok) return amount;
  if (!isUuid(raw.categoryId)) return fail("Pick a category.");
  const spentOn = raw.spentOn ? parseDate(raw.spentOn) : ok(today);
  if (!spentOn.ok) return spentOn;
  const note = parseNote(raw.note ?? "");
  if (!note.ok) return note;
  return ok({ amount: amount.data, categoryId: raw.categoryId, spentOn: spentOn.data, note: note.data });
}

export function parseRestoredExpense(raw: Expense): Result<Expense> {
  if (!isUuid(raw.id) || !isYmd(raw.spentOn) || Number.isNaN(Date.parse(raw.createdAt))) return fail("This expense can't be restored. Add it again.");
  const expense = parseNewExpense({ ...raw, amount: String(raw.amount) }, raw.spentOn);
  return expense.ok ? ok({ id: raw.id, createdAt: raw.createdAt, ...expense.data }) : expense;
}

/** A change to an expense: only the fields given are applied. An empty note clears it. */
export function parseExpenseChange(raw: RawExpense): Result<Partial<ExpenseInput>> {
  const out: Partial<ExpenseInput> = {};
  if (raw.amount != null) {
    const amount = parseAmount(raw.amount);
    if (!amount.ok) return amount;
    out.amount = amount.data;
  }
  if (raw.categoryId != null) {
    if (!isUuid(raw.categoryId)) return fail("Pick a category.");
    out.categoryId = raw.categoryId;
  }
  if (raw.spentOn != null) {
    const spentOn = parseDate(raw.spentOn);
    if (!spentOn.ok) return spentOn;
    out.spentOn = spentOn.data;
  }
  if (raw.note != null) {
    const note = parseNote(raw.note);
    if (!note.ok) return note;
    out.note = note.data;
  }
  if (Object.keys(out).length === 0) return fail("Nothing to change: give an amount, category, date or note.");
  return ok(out);
}

export function parseMonthEdit(raw: RawMonthEdit, today: Ymd): Result<MonthEdit> {
  const save: MonthEdit["save"] = [];
  for (const { id, ...fields } of raw.save) {
    if (!isUuid(id)) return fail("Reload the page and try again.");
    const expense = parseNewExpense(fields, today);
    if (!expense.ok) return expense;
    save.push({ id, ...expense.data });
  }
  if (!raw.remove.every(isUuid)) return fail("Reload the page and try again.");
  if (save.length + raw.remove.length === 0) return fail("Nothing to change.");
  return ok({ save, remove: raw.remove });
}

const MAX_RANGES = 10;
const HEX = /^#[0-9a-f]{6}$/;

/** The first range always starts at 0; the others may come in any order. */
export function parseSpendRanges(raw: { from: string; color: string }[]): Result<SpendRange[]> {
  if (raw.length === 0 || raw.length > MAX_RANGES) return fail(`Use 1 to ${MAX_RANGES} ranges.`);
  const ranges: SpendRange[] = [];
  for (const [i, r] of raw.entries()) {
    const from = i === 0 ? 0 : parseVnd(r.from);
    if (from === null) return fail("Enter an amount above 0 for every range, or remove the empty one.");
    const color = r.color.toLowerCase();
    if (!HEX.test(color)) return fail("Pick a color for every range.");
    if (ranges.some((other) => other.from === from)) return fail("Two ranges start at the same amount. Change or remove one.");
    ranges.push({ from, color });
  }
  return ok(ranges.sort((a, b) => a.from - b.from));
}

function parseAmount(raw: string): Result<number> {
  const amount = parseVnd(raw);
  return amount === null ? fail("Enter an amount above 0.") : ok(amount);
}

function parseDate(raw: string): Result<Ymd> {
  return isYmd(raw) ? ok(raw) : fail("Use a real date written as YYYY-MM-DD.");
}

function parseNote(raw: string): Result<string | null> {
  const note = raw.trim();
  if (note.length > MAX_NOTE) return fail(`Keep the note under ${MAX_NOTE} characters.`);
  return ok(note || null);
}
