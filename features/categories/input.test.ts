import { describe, expect, it } from "vitest";
import { nameKey, parseCategoryChange, parseNewCategory } from "./input";

describe("parseNewCategory", () => {
  it("trims the name and defaults the icon", () => {
    expect(parseNewCategory({ name: "  Cà phê " })).toEqual({ ok: true, data: { name: "Cà phê", icon: "circle" } });
  });

  it("keeps a valid icon", () => {
    expect(parseNewCategory({ name: "Food", icon: "utensils" })).toEqual({
      ok: true,
      data: { name: "Food", icon: "utensils" },
    });
  });

  it("rejects an empty or too long name", () => {
    expect(parseNewCategory({ name: "   " }).ok).toBe(false);
    expect(parseNewCategory({ name: null }).ok).toBe(false);
    expect(parseNewCategory({ name: "x".repeat(41) }).ok).toBe(false);
    expect(parseNewCategory({ name: "x".repeat(40) }).ok).toBe(true);
  });

  it("rejects an unknown icon", () => {
    expect(parseNewCategory({ name: "Food", icon: "not-an-icon" })).toMatchObject({ ok: false, status: 400 });
  });
});

describe("parseCategoryChange", () => {
  it("applies only the fields given", () => {
    expect(parseCategoryChange({ icon: "coffee" })).toEqual({ ok: true, data: { icon: "coffee" } });
    expect(parseCategoryChange({ name: "Coffee", icon: null })).toEqual({ ok: true, data: { name: "Coffee" } });
  });

  it("refuses a change with nothing in it", () => {
    expect(parseCategoryChange({})).toMatchObject({ ok: false });
  });
});

describe("monthly budget", () => {
  it("is saved with a new category or a change", () => {
    expect(parseNewCategory({ name: "Food", budget: "1.500.000" })).toMatchObject({ ok: true, data: { monthlyBudget: 1_500_000 } });
    expect(parseCategoryChange({ budget: "505" })).toEqual({ ok: true, data: { monthlyBudget: 505 } });
  });

  it("is cleared by an empty value and left alone when not given", () => {
    expect(parseCategoryChange({ budget: "" })).toEqual({ ok: true, data: { monthlyBudget: null } });
    expect(parseCategoryChange({ name: "Food" })).toEqual({ ok: true, data: { name: "Food" } });
  });

  it("refuses zero and text", () => {
    expect(parseCategoryChange({ budget: "0" })).toMatchObject({ ok: false, status: 400 });
    expect(parseNewCategory({ name: "Food", budget: "abc" })).toMatchObject({ ok: false, status: 400 });
  });
});

describe("nameKey", () => {
  it("matches names regardless of case and spacing", () => {
    expect(nameKey(" Cà Phê ")).toBe(nameKey("cà phê"));
    // Decomposed (NFD) input, as some keyboards send it, matches the composed form.
    expect(nameKey("ca\u0300 phe\u0302")).toBe(nameKey("cà phê"));
  });
});
