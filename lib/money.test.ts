import { describe, expect, it } from "vitest";
import { formatAmount, formatCompactVnd, formatShortVnd, formatVnd, parseShortVnd, parseVnd } from "./money";

const nbsp = (s: string) => s.replace(/\u00a0/g, " ");

describe("parseVnd", () => {
  it("reads the digits of a field as thousands", () => {
    expect(parseVnd("45")).toBe(45);
    expect(parseVnd("1.800")).toBe(1800);
  });

  it("rejects empty, zero and non-numeric input", () => {
    for (const bad of ["", "   ", "0", "000", "abc"]) expect(parseVnd(bad)).toBeNull();
  });

  it("rejects amounts the database refuses", () => {
    expect(parseVnd("1000000000000")).toBe(1_000_000_000_000);
    expect(parseVnd("1000000000001")).toBeNull();
    expect(parseVnd("9".repeat(30))).toBeNull();
  });
});

describe("formatting", () => {
  it("writes the full dong amount", () => {
    expect(nbsp(formatVnd(45))).toBe("45.000 ₫");
    expect(nbsp(formatVnd(5312))).toBe("5.312.000 ₫");
    expect(nbsp(formatVnd(0))).toBe("0 ₫");
    expect(formatAmount(1800)).toBe("1.800.000");
  });
});

describe("parseShortVnd", () => {
  it.each([
    ["45", 45],
    ["45k", 45],
    ["45K", 45],
    ["45.000", 45],
    ["45000", 45],
    ["45000đ", 45],
    ["1800", 1800],
    ["9000đ", 9],
    ["9.000", 9],
    ["1.250k", 1250],
    ["1,250k", 1250],
    ["1250k", 1250],
    ["1tr", 1000],
    ["1tr2", 1200],
    ["1tr25", 1250],
    ["1.5tr", 1500],
    ["1,5m", 1500],
    ["1.250.000", 1250],
  ])("reads %s", (text, amount) => {
    expect(parseShortVnd(text)).toBe(amount);
  });

  it("rounds to a thousand, never down to nothing", () => {
    expect(parseShortVnd("45.400")).toBe(45);
    expect(parseShortVnd("45.500")).toBe(46);
    expect(parseShortVnd("200đ")).toBe(1);
  });

  it.each(["0", "0k", "0đ", "k", "phở", "1.200tr", "4.50", "45.5", "45kg", ""])("refuses %s", (text) => {
    expect(parseShortVnd(text)).toBeNull();
  });
});

describe("formatShortVnd", () => {
  it("writes the usual shorthand", () => {
    expect(formatShortVnd(45)).toBe("45k");
    expect(formatShortVnd(1200)).toBe("1tr2");
  });

  it.each([1, 45, 999, 1000, 1005, 1250, 12_345, 1_000_000, 12_345_678])("reads back as %d", (n) => {
    expect(parseShortVnd(formatShortVnd(n))).toBe(n);
  });
});

describe("formatCompactVnd", () => {
  it.each([
    [45, "45k"],
    [505, "505k"],
    [1000, "1tr"],
    [1250, "1tr3"],
    [12_500, "12tr5"],
    [120_000, "120tr"],
    [999_990, "1tỷ"],
    [1_200_000, "1tỷ2"],
  ])("shortens %d to %s", (n, text) => {
    expect(formatCompactVnd(n)).toBe(text);
  });
});
