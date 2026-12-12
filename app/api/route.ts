import { ENDPOINTS } from "@/features/shortcuts-api/endpoints";

export function GET() {
  return Response.json({ ok: true, endpoints: ENDPOINTS }, { headers: { "Cache-Control": "no-store" } });
}
