import "server-only";
import type { Fail } from "@/lib/result";
import { readToken, tokenMatches } from "./token";

/** JSON reply that is never cached (every call reads or changes live data). */
export function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export const failJson = (f: Fail) => json({ ok: false, error: f.error }, f.status);

/** Returns an error response when the request may not use the API, else null. */
export function denied(request: Request): Response | null {
  const expected = process.env.API_TOKEN;
  if (!expected) return json({ ok: false, error: "The API is off. Set API_TOKEN on the server to turn it on." }, 503);
  if (!tokenMatches(readToken(request), expected)) {
    return json({ ok: false, error: "Wrong or missing token. Add ?token=<your API token> to the URL." }, 401);
  }
  return null;
}
