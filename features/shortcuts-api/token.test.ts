import { describe, expect, it } from "vitest";
import { readToken, tokenMatches } from "./token";

describe("tokenMatches", () => {
  it("accepts only the exact token", () => {
    expect(tokenMatches("abc123", "abc123")).toBe(true);
    expect(tokenMatches("abc124", "abc123")).toBe(false);
    expect(tokenMatches("abc1234", "abc123")).toBe(false);
  });

  it("refuses missing tokens, and everything when no token is configured", () => {
    expect(tokenMatches(null, "abc123")).toBe(false);
    expect(tokenMatches("", "abc123")).toBe(false);
    expect(tokenMatches("abc123", "")).toBe(false);
  });
});

describe("readToken", () => {
  it("reads ?token= from the URL", () => {
    expect(readToken(new Request("https://x.test/api/expenses?token=t1"))).toBe("t1");
  });

  it("prefers the Authorization header", () => {
    const r = new Request("https://x.test/api/expenses?token=t1", { headers: { Authorization: "Bearer t2" } });
    expect(readToken(r)).toBe("t2");
  });

  it("returns null when neither is there", () => {
    expect(readToken(new Request("https://x.test/api/expenses"))).toBeNull();
  });
});
