import { describe, expect, it } from "vitest";
import { formatVnd, parseVnd } from "./money";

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
