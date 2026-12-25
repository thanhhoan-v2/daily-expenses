import "server-only";
import type { Fail } from "@/lib/result";

/** JSON reply that is never cached (every call reads or changes live data). */
export function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export const failJson = (f: Fail) => json({ ok: false, error: f.error, title: "Not saved", body: f.error }, f.status);
