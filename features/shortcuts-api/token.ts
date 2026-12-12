import { createHash, timingSafeEqual } from "node:crypto";

/** The token from "Authorization: Bearer <t>" or, for plain links, ?token=<t>. The header wins. */
export function readToken(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (header?.toLowerCase().startsWith("bearer ")) return header.slice(7).trim() || null;
  return new URL(request.url).searchParams.get("token");
}

/** Constant-time compare (hashing first makes the lengths equal). */
export function tokenMatches(given: string | null | undefined, expected: string): boolean {
  if (!given || !expected) return false;
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}
