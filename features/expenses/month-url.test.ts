import { describe, expect, it } from "vitest";
import { monthUrl } from "./month-url";

describe("monthUrl", () => {
  it("names the month in the address", () => {
    expect(monthUrl("2026-11", "2027-01")).toBe("/?m=2026-11");
    expect(monthUrl("2027-02", "2027-01")).toBe("/?m=2027-02");
  });

  it("is the plain home address for this month, which the phone already has", () => {
    expect(monthUrl("2027-01", "2027-01")).toBe("/");
  });
});
