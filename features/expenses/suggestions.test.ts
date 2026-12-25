import { describe, expect, it } from "vitest";
import { lastCategoryByNote, suggestNotes, type NoteUse } from "./suggestions";

const u = (categoryId: string, note: string, createdAt: string): NoteUse => ({ categoryId, note, createdAt });

describe("suggestNotes", () => {
  it("puts the most used note first, even when another was used more recently", () => {
    const s = suggestNotes([
      u("coffee", "Highlands", "2026-12-01T01:00:00Z"),
      u("coffee", "Highlands", "2026-12-02T01:00:00Z"),
      u("coffee", "Phúc Long", "2026-12-10T01:00:00Z"),
    ]);
    expect(s.coffee).toEqual(["Highlands", "Phúc Long"]);
  });

  it("breaks ties by the most recent use", () => {
    const s = suggestNotes([
      u("food", "Phở", "2026-12-01T01:00:00Z"),
      u("food", "Bún chả", "2026-12-05T01:00:00Z"),
      u("food", "Cơm tấm", "2026-12-03T01:00:00Z"),
    ]);
    expect(s.food).toEqual(["Bún chả", "Cơm tấm", "Phở"]);
  });

  it("counts a note once across case and spacing, shown as last written", () => {
    const s = suggestNotes([
      u("food", "phở  bò", "2026-12-01T01:00:00Z"),
      u("food", " Phở bò ", "2026-12-04T01:00:00Z"),
      u("food", "Bánh mì", "2026-12-05T01:00:00Z"),
    ]);
    expect(s.food).toEqual(["Phở bò", "Bánh mì"]);
  });

  it("skips blank notes", () => {
    expect(suggestNotes([u("food", "   ", "2026-12-01T01:00:00Z")])).toEqual({});
  });

  it("keeps categories apart", () => {
    const s = suggestNotes([u("food", "Phở", "2026-12-01T01:00:00Z"), u("coffee", "Highlands", "2026-12-01T02:00:00Z")]);
    expect(s).toEqual({ food: ["Phở"], coffee: ["Highlands"] });
  });

  it("returns at most five per category", () => {
    const uses = ["a", "b", "c", "d", "e", "f", "g"].map((n, i) => u("food", n, `2026-12-0${i + 1}T01:00:00Z`));
    expect(suggestNotes(uses).food).toHaveLength(5);
  });

  it("has no entry for a category never used", () => {
    expect(suggestNotes([u("food", "Phở", "2026-12-01T01:00:00Z")]).coffee).toBeUndefined();
  });
});

describe("lastCategoryByNote", () => {
  it("remembers the latest category of a note, whatever its case or spacing", () => {
    const last = lastCategoryByNote([
      { categoryId: "new", note: "Cà  phê", createdAt: "2026-12-02" },
      { categoryId: "old", note: "cà phê", createdAt: "2026-12-01" },
      { categoryId: "old", note: "  ", createdAt: "2026-12-03" },
    ]);
    expect([...last]).toEqual([["cà phê", "new"]]);
  });
});
