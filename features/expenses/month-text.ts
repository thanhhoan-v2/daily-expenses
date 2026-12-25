import type { Category } from "@/features/categories/types";
import { isYmd, monthOf, type Ym, type Ymd } from "@/lib/dates";
import { formatVnd, parseShortVnd } from "@/lib/money";
import { parseNewExpense, type ExpenseInput } from "./input";
import { noteKey } from "./suggestions";
import type { Expense } from "./types";

export type MonthTextContext = {
  month: Ym;
  today: Ymd;
  expenses: Expense[];
  categories: Category[];
  // By noteKey.
  guesses: Map<string, string>;
  defaultCategoryId: string | null;
};

export type MonthPlan = {
  added: ExpenseInput[];
  changed: (ExpenseInput & { id: string })[];
  removed: string[];
};

export type MonthReading = { ok: true; plan: MonthPlan } | { ok: false; line: number; message: string };

const DAY = /^(\d{1,2})\/(\d{1,2})$/;

const dayHeading = (d: Ymd) => `${d.slice(8)}/${d.slice(5, 7)}`;
const oneLine = (note: string | null) => (note ?? "").replace(/\s+/g, " ").trim();
const keyByCategory = (categories: Category[]) => new Map(categories.map((c) => [c.id, noteKey(c.name)]));

export function writeMonthText({ month, today, expenses, categories }: Pick<MonthTextContext, "month" | "today" | "expenses" | "categories">): { text: string; caret: number } {
  const names = new Map(categories.map((c) => [c.id, c.name]));
  const days = new Map<Ymd, string[]>();
  if (month === monthOf(today)) days.set(today, [""]);
  for (const e of expenses) {
    const line = [formatVnd(e.amount), oneLine(e.note), `#${oneLine(names.get(e.categoryId) ?? "Unknown")}`].filter(Boolean).join(" ");
    days.set(e.spentOn, [...(days.get(e.spentOn) ?? []), line]);
  }
  const sorted = [...days].sort(([a], [b]) => (a < b ? 1 : -1));
  const write = (some: typeof sorted) => some.map(([day, lines]) => [dayHeading(day), ...lines].join("\n") + "\n\n").join("");
  const planned = month === monthOf(today) ? write(sorted.filter(([day]) => day > today)) : "";
  const text = write(sorted).slice(0, -2);
  return { text, caret: text.indexOf("\n", planned.length) + 1 };
}

// Compares with the expenses the text was written from, not the database, so one added meanwhile by a Shortcut is not taken for a deleted line.
export function readMonthText(text: string, ctx: MonthTextContext): MonthReading {
  const lookup = categoryLookup(ctx, new Set(ctx.expenses.map((e) => e.categoryId)));

  const typed: ExpenseInput[] = [];
  let day: Ymd | null = ctx.month === monthOf(ctx.today) ? ctx.today : null;

  for (const [line, raw] of text.normalize("NFC").split("\n").entries()) {
    const content = raw.trim();
    if (!content) continue;
    const stop = (message: string): MonthReading => ({ ok: false, line, message: `"${shorten(content)}": ${message}` });

    const heading = DAY.exec(content);
    if (heading) {
      const date = `${ctx.month.slice(0, 4)}-${heading[2].padStart(2, "0")}-${heading[1].padStart(2, "0")}`;
      if (monthOf(date) !== ctx.month) return stop(`use a day in this month, like 01/${ctx.month.slice(5)}.`);
      if (!isYmd(date)) return stop("this is not a real date.");
      day = date;
      continue;
    }
    if (!day) return stop(`put a day above it, like 01/${ctx.month.slice(5)}.`);

    const read = readLine(content, lookup);
    if (!read.ok) return stop(read.message);

    const input = parseNewExpense({ amount: String(read.amount), categoryId: read.categoryId, spentOn: day, note: read.note }, ctx.today);
    if (!input.ok) return stop(input.error);
    typed.push(input.data);
  }
  return { ok: true, plan: planChanges(ctx, typed) };
}

type LineContext = Pick<MonthTextContext, "categories" | "guesses" | "defaultCategoryId">;
type LineReading = { ok: true; amount: number; note: string; categoryId: string } | { ok: false; message: string };

/** One line on its own, such as "45k phở bò #Em" from a Shortcut. */
export const readExpenseLine = (line: string, ctx: LineContext): LineReading => readLine(line.normalize("NFC").trim(), categoryLookup(ctx));

function categoryLookup(ctx: LineContext, usedArchived: Set<string> = new Set()) {
  // Active ones last, so they win when an archived category has the same name.
  const usable = ctx.categories
    .filter((c) => !c.archived || usedArchived.has(c.id))
    .sort((a, b) => Number(b.archived) - Number(a.archived));
  const ids = new Set(usable.map((c) => c.id));
  return {
    byName: new Map(usable.map((c) => [noteKey(c.name), c.id])),
    forNote: (note: string) => {
      const guess = ctx.guesses.get(noteKey(note));
      return guess && ids.has(guess) ? guess : (defaultCategory(ctx)?.id ?? null);
    },
  };
}

function readLine(content: string, { byName, forNote }: ReturnType<typeof categoryLookup>): LineReading {
  const { body, category } = splitCategory(content, (name) => byName.has(noteKey(name)));
  const money = splitAmount(body);
  if (!money) return { ok: false, message: "start with an amount, like 45k or 1tr2." };
  const categoryId = category === null ? forNote(money.note) : (byName.get(noteKey(category)) ?? null);
  if (!categoryId) return { ok: false, message: category ? `there is no category called ${category}.` : "add a category, like #name." };
  return { ok: true, ...money, categoryId };
}

export const defaultCategory = ({ categories, defaultCategoryId }: Pick<MonthTextContext, "categories" | "defaultCategoryId">) =>
  categories.find((c) => c.id === defaultCategoryId && !c.archived);

export function setLineCategory(text: string, caret: number, name: string, categories: Category[]): { text: string; caret: number } {
  const start = text.lastIndexOf("\n", caret - 1) + 1;
  const newline = text.indexOf("\n", caret);
  const end = newline === -1 ? text.length : newline;
  const content = text.slice(start, end).trim();
  if (!content || DAY.test(content)) return { text, caret };
  const known = new Set(categories.map((c) => noteKey(c.name)));
  const line = `${splitCategory(content, (n) => known.has(noteKey(n))).body} #${name}`.trim();
  return { text: text.slice(0, start) + line + text.slice(end), caret: start + line.length };
}

// Notes and category names can both hold a "#", so the first one that starts a known name wins.
function splitCategory(content: string, isKnown: (name: string) => boolean): { body: string; category: string | null } {
  const marks = [...content.matchAll(/(?<=^|\s)#/g)].map((m) => m.index);
  if (marks.length === 0) return { body: content, category: null };
  const at = marks.find((i) => isKnown(content.slice(i + 1))) ?? marks[marks.length - 1];
  return { body: content.slice(0, at).trim(), category: content.slice(at + 1).trim() };
}

function splitAmount(body: string): { amount: number; note: string } | null {
  const words = body.split(/\s+/);
  const first = parseShortVnd(words[0]);
  if (first !== null) return { amount: first, note: words.slice(1).join(" ") };
  const last = parseShortVnd(words[words.length - 1]);
  return last === null ? null : { amount: last, note: words.slice(0, -1).join(" ") };
}

// Closest match first, so an edited line keeps its expense instead of becoming a delete and an add.
function planChanges({ expenses, categories }: MonthTextContext, typed: ExpenseInput[]): MonthPlan {
  const names = keyByCategory(categories);
  const day = (e: Expense, t: ExpenseInput) => e.spentOn === t.spentOn;
  const amount = (e: Expense, t: ExpenseInput) => e.amount === t.amount;
  const note = (e: Expense, t: ExpenseInput) => oneLine(e.note).normalize("NFC") === (t.note ?? "");
  const category = (e: Expense, t: ExpenseInput) => names.get(e.categoryId) === names.get(t.categoryId);
  const hasNote = (_: Expense, t: ExpenseInput) => t.note !== null;

  const left = new Set(expenses);
  const unmatched = new Set(typed);
  const changed: MonthPlan["changed"] = [];
  const pair = (rules: ((e: Expense, t: ExpenseInput) => boolean)[], onMatch: (e: Expense, t: ExpenseInput) => void) => {
    for (const t of unmatched) {
      for (const e of left) {
        if (!rules.every((same) => same(e, t))) continue;
        left.delete(e);
        unmatched.delete(t);
        onMatch(e, t);
        break;
      }
    }
  };
  const change = (e: Expense, t: ExpenseInput) => {
    changed.push({ ...t, id: e.id, categoryId: category(e, t) ? e.categoryId : t.categoryId });
  };

  pair([day, amount, note, category], () => {});
  pair([day, note, category], change);
  pair([day, note, hasNote], change);
  pair([day, amount, category], change);
  pair([day, amount], change);
  pair([amount, note, category], change);
  return { added: [...unmatched], changed, removed: [...left].map((e) => e.id) };
}

const shorten = (s: string) => (s.length > 24 ? `${s.slice(0, 23)}…` : s);
