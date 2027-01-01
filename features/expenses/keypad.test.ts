import { describe, expect, it } from "vitest";
import { parseFormStart, typeKey } from "./keypad";

const type = (...keys: string[]) => keys.reduce(typeKey, "");

describe("typeKey", () => {
  it("adds digits, and two zeros at once", () => {
    expect(type("4", "5")).toBe("45");
    expect(type("1", "2", "00")).toBe("1200");
  });

  it("never starts with a zero", () => {
    expect(type("0")).toBe("");
    expect(type("00", "0", "7")).toBe("7");
  });

  it("deletes the last digit, and nothing when empty", () => {
    expect(type("4", "5", "del")).toBe("4");
    expect(type("del")).toBe("");
  });

  it("stops at the longest amount a form takes", () => {
    expect(type(..."123456789", "1")).toBe("123456789");
    expect(type(..."12345678", "00")).toBe("123456780");
  });
});

describe("parseFormStart", () => {
  const today = "2027-01-01";

  it("fills in the amount and the day from the keypad", () => {
    expect(parseFormStart({ amount: "45", on: "2026-12-13" }, today)).toEqual({ amount: 45, spentOn: "2026-12-13" });
  });

  it("starts empty and on today without them, or when they make no sense", () => {
    expect(parseFormStart({}, today)).toEqual({ amount: null, spentOn: today });
    expect(parseFormStart({ amount: "abc", on: "2026-02-30" }, today)).toEqual({ amount: null, spentOn: today });
    expect(parseFormStart({ amount: ["1", "2"], on: ["x"] }, today)).toEqual({ amount: null, spentOn: today });
  });
});
