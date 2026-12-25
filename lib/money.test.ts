import { describe, expect, it } from "vitest";
import { formatShortVnd, formatVnd, parseShortVnd, parseVnd, formatCompactVnd } from "./money";

const nbsp = (s: string) => s.replace(/\u00a0/g, " ");

describe("parseVnd", () => {
  it("reads dot-grouped and plain amounts as whole dong", () => {
    expect(parseVnd("45.000")).toBe(45000);
    expect(parseVnd("45000")).toBe(45000);
    expect(parseVnd("1.250.000 ₫")).toBe(1250000);
  });

  it("rejects empty, zero and non-numeric input", () => {
    expect(parseVnd("")).toBeNull();
    expect(parseVnd("   ")).toBeNull();
    expect(parseVnd("0")).toBeNull();
    expect(parseVnd("000")).toBeNull();
    expect(parseVnd("abc")).toBeNull();
  });

  it("rejects amounts over one trillion dong", () => {
    expect(parseVnd("1000000000000")).toBe(1_000_000_000_000);
    expect(parseVnd("1000000000001")).toBeNull();
    expect(parseVnd("9".repeat(30))).toBeNull();
  });
});

describe("formatVnd", () => {
  it("formats in vi-VN with dot grouping and the dong sign", () => {
    expect(nbsp(formatVnd(45000))).toBe("45.000 ₫");
    expect(nbsp(formatVnd(0))).toBe("0 ₫");
  });
});

describe("parseShortVnd", () => {
  it.each([
    ["45k", 45_000],
    ["45K", 45_000],
    ["45k5", 45_500],
    ["1tr", 1_000_000],
    ["1tr2", 1_200_000],
    ["1tr25", 1_250_000],
    ["1.5tr", 1_500_000],
    ["1,5m", 1_500_000],
    ["45.000", 45_000],
    ["45000", 45_000],
    ["505", 505],
    ["500đ", 500],
  ])("reads %s", (text, amount) => {
    expect(parseShortVnd(text)).toBe(amount);
  });

  it.each(["0", "0k", "k", "phở", "1.200k", "4.50", "45kg", ""])("refuses %s", (text) => {
    expect(parseShortVnd(text)).toBeNull();
  });
});

describe("formatShortVnd", () => {
  it("writes the usual shorthand", () => {
    expect(formatShortVnd(45_000)).toBe("45k");
    expect(formatShortVnd(1_200_000)).toBe("1tr2");
    expect(formatShortVnd(45_500)).toBe("45.500");
    expect(formatShortVnd(505)).toBe("505");
  });

  it.each([1, 999, 1000, 45_500, 999_000, 1_000_000, 1_005_000, 1_250_000, 12_345_678, 1_000_000_000_000])("reads back as %d", (n) => {
    expect(parseShortVnd(formatShortVnd(n))).toBe(n);
  });
});

describe("formatCompactVnd", () => {
  it.each([
    [505, "505"],
    [1000, "1k"],
    [2400, "2k4"],
    [1960, "2k"],
    [9960, "10k"],
    [132_000, "132k"],
    [45_500, "46k"],
    [999_600, "1tr"],
    [1_250_000, "1tr3"],
    [12_500_000, "12tr5"],
    [120_000_000, "120tr"],
    [999_990_000, "1tỷ"],
    [1_200_000_000, "1tỷ2"],
  ])("shortens %d to %s", (n, text) => {
    expect(formatCompactVnd(n)).toBe(text);
  });
});
