import { describe, expect, it } from "vitest";
import { formatDay, formatMonth, isYmd, monthRange, parseMonth, shiftMonth, todayIn, monthGrid } from "./dates";

describe("todayIn", () => {
  it("uses the app timezone, not UTC", () => {
    // 20:00 UTC on 12 Dec is 03:00 on 13 Dec in Ho Chi Minh City (UTC+7).
    const now = new Date("2026-12-12T20:00:00Z");
    expect(todayIn("Asia/Ho_Chi_Minh", now)).toBe("2026-12-13");
    expect(todayIn("UTC", now)).toBe("2026-12-12");
  });
});

describe("months", () => {
  it("shifts across year boundaries", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2026-03", -14)).toBe("2025-01");
  });

  it("gives a half-open range for the month", () => {
    expect(monthRange("2026-12")).toEqual({ start: "2026-12-01", end: "2027-01-01" });
    expect(monthRange("2028-02")).toEqual({ start: "2028-02-01", end: "2028-03-01" });
  });

  it("accepts only YYYY-MM month params", () => {
    expect(parseMonth("2026-12")).toBe("2026-12");
    expect(parseMonth("2026-13")).toBeNull();
    expect(parseMonth("2026-1")).toBeNull();
    expect(parseMonth(["2026-12"])).toBeNull();
    expect(parseMonth(undefined)).toBeNull();
  });

  it("names the month", () => {
    expect(formatMonth("2026-12")).toBe("December 2026");
  });
});

describe("isYmd", () => {
  it("accepts real dates only", () => {
    expect(isYmd("2026-12-12")).toBe(true);
    expect(isYmd("2028-02-29")).toBe(true);
    expect(isYmd("2026-02-29")).toBe(false);
    expect(isYmd("2026-12-32")).toBe(false);
    expect(isYmd("12/12/2026")).toBe(false);
    expect(isYmd("")).toBe(false);
  });
});

describe("formatDay", () => {
  const today = "2026-12-12";
  it("says Today and Yesterday", () => {
    expect(formatDay("2026-12-12", today)).toBe("Today");
    expect(formatDay("2026-12-11", today)).toBe("Yesterday");
  });
  it("shows weekday and date otherwise, with the year only when it differs", () => {
    expect(formatDay("2026-12-08", today)).toBe("Tue 8 Dec");
    expect(formatDay("2025-12-31", "2026-01-02")).toBe("Wed 31 Dec 2025");
  });
  it("can leave the year out under a title that already has it", () => {
    expect(formatDay("2025-12-30", "2026-01-02", false)).toBe("Tue 30 Dec");
    expect(formatDay("2026-01-02", "2026-01-02", false)).toBe("Today");
  });
  it("handles yesterday across a month boundary", () => {
    expect(formatDay("2026-11-30", "2026-12-01")).toBe("Yesterday");
  });
});

describe("monthGrid", () => {
  it("lines the 1st up with its weekday, Monday first", () => {
    // 1 Dec 2026 is a Tuesday, 1 Nov 2026 a Sunday, 1 Jun 2026 a Monday.
    expect(monthGrid("2026-12").blanks).toBe(1);
    expect(monthGrid("2026-11").blanks).toBe(6);
    expect(monthGrid("2026-06").blanks).toBe(0);
  });

  it("lists every day, leap years included", () => {
    const december = monthGrid("2026-12").days;
    expect([december[0], december[30], december.length]).toEqual(["2026-12-01", "2026-12-31", 31]);
    expect(monthGrid("2026-02").days).toHaveLength(28);
    expect(monthGrid("2028-02").days).toHaveLength(29);
  });
});
