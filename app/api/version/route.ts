import { monthVersion } from "@/features/shortcuts-api/version";

export function GET(request: Request) {
  return monthVersion(request);
}
