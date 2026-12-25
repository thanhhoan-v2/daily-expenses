import "server-only";
import { getMonthVersion } from "@/features/expenses/version";
import { monthOf, parseMonth, todayIn } from "@/lib/dates";
import { appTimeZone } from "@/lib/db";
import { json } from "./http";

/** GET /api/version?month=YYYY-MM&have=<version>. The open app asks every 5 seconds, so "no change" is an empty reply. */
export async function monthVersion(request: Request): Promise<Response> {
  const q = new URL(request.url).searchParams;
  const version = await getMonthVersion(parseMonth(q.get("month")) ?? monthOf(todayIn(appTimeZone())));
  if (q.get("have") === version) return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  return json({ ok: true, version });
}
