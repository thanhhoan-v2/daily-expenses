import { describe, expect, it } from "vitest";
import { spentBy } from "@/features/expenses/summary";
import { balanceOf, moneyInAfter, parseBalanceChange, addStep, parseBudget } from "./input";

describe("parseBudget", () => {
  it("reads an amount, and an empty one as no budget", () => {
    expect(parseBudget("5.000")).toEqual({ ok: true, data: 5000 });
    expect(parseBudget(" ")).toEqual({ ok: true, data: null });
  });

  it("refuses zero and text", () => {
    expect(parseBudget("0").ok).toBe(false);
    expect(parseBudget("abc").ok).toBe(false);
  });
});

describe("parseBalanceChange", () => {
  it("reads the money you have, zero included, and empty as off", () => {
    expect(parseBalanceChange({ kind: "set", amount: "12.400" })).toEqual({ ok: true, data: { kind: "set", balance: 12400 } });
    expect(parseBalanceChange({ kind: "set", amount: "0" })).toEqual({ ok: true, data: { kind: "set", balance: 0 } });
    expect(parseBalanceChange({ kind: "set", amount: " " })).toEqual({ ok: true, data: { kind: "set", balance: null } });
  });

  it("reads money to add", () => {
    expect(parseBalanceChange({ kind: "add", amount: "15000" })).toEqual({ ok: true, data: { kind: "add", amount: 15000 } });
  });

  it.each(["", "0", "abc", "9999999999999"])("refuses adding %j", (amount) => {
    expect(parseBalanceChange({ kind: "add", amount }).ok).toBe(false);
  });

  it.each(["abc", "9999999999999"])("refuses setting %j", (amount) => {
    expect(parseBalanceChange({ kind: "set", amount }).ok).toBe(false);
  });
});

describe("addStep", () => {
  it("adds when nothing changed since the form was shown", () => {
    expect(addStep(15000, "17000", 17000)).toBe("add");
  });

  it("does not add again when the first try went through", () => {
    expect(addStep(15000, "17000", 32000)).toBe("done");
  });

  it("stops when the money was changed somewhere else, or switched off", () => {
    expect(addStep(15000, "17000", 20000)).toBe("changed");
    expect(addStep(15000, "17000", null)).toBe("changed");
  });

  it("stops when the form did not say what it showed", () => {
    expect(addStep(15000, "", 17000)).toBe("changed");
    expect(addStep(15000, "abc", 17000)).toBe("changed");
  });
});

describe("balance", () => {
  it("starts at the amount typed, whatever was spent before", () => {
    const moneyIn = moneyInAfter({ kind: "set", balance: 10000 }, null, 7000);
    expect(balanceOf(moneyIn, 7000)).toBe(10000);
  });

  it("goes down with each later expense, and back up when one is deleted", () => {
    const moneyIn = moneyInAfter({ kind: "set", balance: 10000 }, null, 7000);
    expect(balanceOf(moneyIn, 7000 + 45)).toBe(9955);
    expect(balanceOf(moneyIn, 7000 - 500)).toBe(10500);
  });

  it("keeps the amount typed until a planned expense falls due", () => {
    const planned = [{ amount: 2000, spentOn: "2027-01-01" }];
    const moneyIn = moneyInAfter({ kind: "set", balance: 10000 }, null, spentBy("2026-12-25", 9000, planned));
    expect(balanceOf(moneyIn, spentBy("2026-12-25", 9000, planned))).toBe(10000);
    expect(balanceOf(moneyIn, spentBy("2027-01-01", 9000, planned))).toBe(8000);
  });

  it("can go below zero", () => {
    const moneyIn = moneyInAfter({ kind: "set", balance: 100 }, null, 7000);
    expect(balanceOf(moneyIn, 7000 + 250)).toBe(-150);
  });

  it("adds money on top of what is left", () => {
    const moneyIn = moneyInAfter({ kind: "set", balance: 10000 }, null, 7000);
    expect(balanceOf(moneyInAfter({ kind: "add", amount: 15000 }, moneyIn, 9000), 9000)).toBe(23000);
  });

  it("adds to nothing when it was off", () => {
    expect(balanceOf(moneyInAfter({ kind: "add", amount: 15000 }, null, 7000), 7000)).toBe(15000);
  });

  it("typing a new amount replaces the old one", () => {
    expect(balanceOf(moneyInAfter({ kind: "set", balance: 300 }, 17000, 9000), 9000)).toBe(300);
  });

  it("can be switched off", () => {
    expect(balanceOf(moneyInAfter({ kind: "set", balance: null }, 17000, 9000), 9000)).toBeNull();
  });
});
