import { describe, expect, it } from "vitest";
import type { Category } from "@/features/categories/types";
import { readExpenseLine, readMonthText, setLineCategory, writeMonthText, type MonthTextContext } from "./month-text";
import type { Expense } from "./types";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const cat = (n: number, name: string, archived = false): Category => ({ id: id(n), name, icon: "circle", archived, monthlyBudget: null });
const food = cat(1, "Ăn uống");
const travel = cat(2, "Đi lại");
const oldGym = cat(3, "Gym", true);
const exp = (n: number, amount: number, note: string | null, c: Category, spentOn = "2026-12-24"): Expense => ({
  id: id(n),
  amount,
  note,
  categoryId: c.id,
  spentOn,
  createdAt: `2026-12-24T00:00:${n}Z`,
});

const pho = exp(11, 45, "phở bò", food);
const grab = exp(12, 120, "grab", travel);
const ctx = (over: Partial<MonthTextContext> = {}): MonthTextContext => ({
  month: "2026-12",
  today: "2026-12-25",
  expenses: [pho, grab],
  categories: [food, travel, oldGym],
  guesses: new Map([["cà phê", food.id], ["tạ", oldGym.id]]),
  defaultCategoryId: null,
  ...over,
});
const text = "24/12\n45k phở bò #Ăn uống\n120k grab #Đi lại";
const plan = (t: string, c = ctx()) => {
  const r = readMonthText(t, c);
  if (!r.ok) throw new Error(r.message);
  return r.plan;
};
const added = (t: string, c = ctx({ expenses: [] })) => plan(t, c).added;
const NOTHING = { added: [], changed: [], removed: [] };

describe("reading lines", () => {
  it("reads amount, note and category under a day", () => {
    expect(added("24/12\n1tr2 vé tàu #đi lại")).toEqual([{ amount: 1200, note: "vé tàu", categoryId: travel.id, spentOn: "2026-12-24" }]);
  });

  it("uses today for lines above the first day", () => {
    expect(added("45k phở #Ăn uống")[0].spentOn).toBe("2026-12-25");
  });

  it("accepts a day still to come, in this month or a later one", () => {
    expect(added("31/12\n45k phở #Ăn uống")[0].spentOn).toBe("2026-12-31");
    expect(added("02/01\n45k phở #Ăn uống", ctx({ month: "2027-01", expenses: [] }))[0].spentOn).toBe("2027-01-02");
  });

  it("takes the amount from the end when the line starts with words", () => {
    expect(added("phở bò 45k #Ăn uống")[0]).toMatchObject({ amount: 45, note: "phở bò" });
  });

  it("keeps a # that belongs to the note, and allows no note", () => {
    expect(added("7k bus #8 #đi lại")[0]).toMatchObject({ note: "bus #8", categoryId: travel.id });
    expect(added("7k #đi lại")[0].note).toBeNull();
  });

  it("matches Vietnamese names typed with combining accents", () => {
    expect(added("45k #ăn uống".normalize("NFD"))[0].categoryId).toBe(food.id);
  });

  it.each([
    ["24/12\n45k phở #Ăn uống\nphở #Ăn uống", 2, "amount"],
    ["phở bò #Ăn uống", 0, "amount"],
    ["45k phở #Nope", 0, "no category called Nope"],
    ["31/11", 0, "this month"],
    ["32/12", 0, "real date"],
    [`45k ${"a".repeat(201)} #Ăn uống`, 0, "200"],
  ])("stops at a line it can't read: %j", (t, line, message) => {
    const r = readMonthText(t, ctx());
    expect(r).toMatchObject({ ok: false, line });
    expect(!r.ok && r.message).toContain(message);
  });

  it("asks for a day above the first line in a past month", () => {
    expect(readMonthText("45k #Ăn uống", ctx({ month: "2026-11", expenses: [] }))).toMatchObject({ ok: false, line: 0 });
  });
});

describe("working out changes", () => {
  it("finds nothing to do for the same or reordered lines", () => {
    expect(plan(text)).toEqual(NOTHING);
    expect(plan("24/12\n120k grab #Đi lại\n\n45k phở bò #Ăn uống")).toEqual(NOTHING);
  });

  it("keeps the expense when one part of its line changes", () => {
    const one = (t: string) => plan(t, ctx({ expenses: [pho] }));
    const same = { id: pho.id, amount: 45, note: "phở bò", categoryId: food.id, spentOn: "2026-12-24" };
    expect(one("24/12\n50k phở bò #Ăn uống")).toEqual({ ...NOTHING, changed: [{ ...same, amount: 50 }] });
    expect(one("24/12\n45k phở gà #Ăn uống")).toEqual({ ...NOTHING, changed: [{ ...same, note: "phở gà" }] });
    expect(one("24/12\n45k phở bò #Đi lại")).toEqual({ ...NOTHING, changed: [{ ...same, categoryId: travel.id }] });
    expect(one("23/12\n45k phở bò #Ăn uống")).toEqual({ ...NOTHING, changed: [{ ...same, spentOn: "2026-12-23" }] });
  });

  it("adds new lines and removes missing ones", () => {
    const p = plan("24/12\n45k phở bò #Ăn uống\n30k trà đá #Ăn uống");
    expect(p.added).toMatchObject([{ amount: 30, note: "trà đá" }]);
    expect(p.removed).toEqual([grab.id]);
    expect(plan("").removed).toEqual([pho.id, grab.id]);
  });

  it("counts duplicate lines one by one", () => {
    const twin = { ...pho, id: id(13) };
    const line = "45k phở bò #Ăn uống";
    expect(plan(`24/12\n${line}`, ctx({ expenses: [pho, twin] }))).toEqual({ ...NOTHING, removed: [twin.id] });
    expect(plan(`24/12\n${line}\n${line}`, ctx({ expenses: [pho] })).added).toHaveLength(1);
  });
});

describe("guessing categories", () => {
  it("files a known note where it went last time", () => {
    expect(added("30k Cà Phê")[0].categoryId).toBe(food.id);
  });

  it("asks when the note is new or its category was removed", () => {
    expect(readMonthText("30k trà đá", ctx())).toMatchObject({ ok: false });
    expect(readMonthText("30k tạ", ctx())).toMatchObject({ ok: false });
  });

  it("prefers the category typed on the line", () => {
    expect(added("30k cà phê #Đi lại")[0].categoryId).toBe(travel.id);
  });
});

describe("default category", () => {
  const withDefault = (c: Category) => ctx({ expenses: [], defaultCategoryId: c.id });

  it("files lines with no category and no known note", () => {
    expect(added("150", withDefault(travel))).toEqual([{ amount: 150, note: null, categoryId: travel.id, spentOn: "2026-12-25" }]);
    expect(added("30k trà đá", withDefault(travel))[0].categoryId).toBe(travel.id);
  });

  it("gives way to a typed category and to a known note", () => {
    expect(added("150 #Ăn uống", withDefault(travel))[0].categoryId).toBe(food.id);
    expect(added("30k cà phê", withDefault(travel))[0].categoryId).toBe(food.id);
  });

  it("does not hide a mistyped category", () => {
    expect(readMonthText("150 #Nope", withDefault(travel))).toMatchObject({ ok: false });
  });

  it("is ignored once that category is removed", () => {
    expect(readMonthText("150", withDefault(oldGym))).toMatchObject({ ok: false });
  });
});

describe("readExpenseLine", () => {
  const line = (text: string, over = {}) => readExpenseLine(text, ctx(over));

  it("reads amount, note and category from one line", () => {
    expect(line(" 45k phở bò #đi lại ")).toEqual({ ok: true, amount: 45, note: "phở bò", categoryId: travel.id });
  });

  it("falls back to the note's last category, then the default", () => {
    expect(line("30k cà phê", { defaultCategoryId: travel.id })).toMatchObject({ categoryId: food.id });
    expect(line("30k trà đá", { defaultCategoryId: travel.id })).toMatchObject({ categoryId: travel.id });
    expect(line("30k trà đá")).toMatchObject({ ok: false });
  });

  it("refuses a removed category, an unknown one and a line without an amount", () => {
    expect(line("30k tạ #Gym")).toMatchObject({ ok: false });
    expect(line("30k x #Nope")).toMatchObject({ ok: false });
    expect(line("phở bò")).toMatchObject({ ok: false });
    expect(line("")).toMatchObject({ ok: false });
  });
});

describe("round trip", () => {
  it("changes nothing when the text is saved as it was opened", () => {
    const gym = cat(4, "Gym");
    const expenses = [
      pho,
      grab,
      exp(14, 500, null, food, "2026-12-30"),
      exp(15, 1005, "  two\nlines  #tag ", travel, "2026-12-02"),
      exp(16, 12_345_678, "30k", food, "2026-12-01"),
      exp(17, 300, null, oldGym, "2026-12-01"),
    ];
    const c = ctx({ expenses, categories: [food, travel, oldGym, gym] });
    expect(plan(writeMonthText(c).text, c)).toEqual(NOTHING);
  });

  it("opens this month on an empty line under today", () => {
    const { text: t, caret } = writeMonthText(ctx());
    expect(t).toBe(`25/12\n\n\n${text}`);
    expect(t.slice(0, caret)).toBe("25/12\n");
    const withPlanned = writeMonthText(ctx({ expenses: [exp(14, 500, null, food, "2026-12-30"), pho] }));
    expect(withPlanned.text).toBe("30/12\n500k #Ăn uống\n\n25/12\n\n\n24/12\n45k phở bò #Ăn uống");
    expect(withPlanned.text.slice(0, withPlanned.caret)).toBe("30/12\n500k #Ăn uống\n\n25/12\n");
    expect(writeMonthText(ctx({ month: "2026-11", expenses: [] })).text).toBe("");
  });
});

describe("setLineCategory", () => {
  it("adds or replaces the category on the caret's line only", () => {
    const all = [food, travel];
    expect(setLineCategory("24/12\n45k phở\n7k bus", 8, "Ăn uống", all).text).toBe("24/12\n45k phở #Ăn uống\n7k bus");
    expect(setLineCategory("45k phở #Ăn uống", 3, "Đi lại", all)).toEqual({ text: "45k phở #Đi lại", caret: 15 });
    expect(setLineCategory("24/12\n", 2, "Đi lại", all).text).toBe("24/12\n");
  });
});
