/** One past use of a note, as read from the expenses table. */
export type NoteUse = { categoryId: string; note: string; createdAt: string };

/** Category id to its suggested notes, best first. A category with no notes has no key. */
export type NoteSuggestions = Record<string, string[]>;

export const noteKey = (note: string) => note.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("vi");

export function lastCategoryByNote(uses: NoteUse[]): Map<string, string> {
  const oldestFirst = [...uses].sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0));
  return new Map(oldestFirst.filter((u) => u.note.trim()).map((u) => [noteKey(u.note), u.categoryId]));
}

/**
 * Per category, the notes used most often; ties go to the most recently used.
 * The same note in another case or spacing counts once and shows as last written.
 */
export function suggestNotes(uses: NoteUse[], max = 5): NoteSuggestions {
  const byCategory = new Map<string, Map<string, { note: string; count: number; last: string }>>();
  for (const u of uses) {
    const note = u.note.trim().replace(/\s+/g, " ");
    if (!note) continue;
    const key = noteKey(note);
    let notes = byCategory.get(u.categoryId);
    if (!notes) byCategory.set(u.categoryId, (notes = new Map()));
    const seen = notes.get(key);
    if (!seen) notes.set(key, { note, count: 1, last: u.createdAt });
    else {
      seen.count++;
      if (u.createdAt > seen.last) Object.assign(seen, { note, last: u.createdAt });
    }
  }
  return Object.fromEntries(
    [...byCategory].map(([categoryId, notes]) => [
      categoryId,
      [...notes.values()]
        .sort((a, b) => b.count - a.count || (a.last < b.last ? 1 : a.last > b.last ? -1 : 0))
        .slice(0, max)
        .map((n) => n.note),
    ]),
  );
}
