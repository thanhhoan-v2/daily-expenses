import "server-only";
import { cacheLife } from "next/cache";
import { todayIn, type Ymd } from "./dates";
import { appTimeZone } from "./db";

/** Cached because Next.js cannot preload an uncached clock read. Can lag a few minutes after midnight, so writes use `todayIn`. */
export async function getToday(): Promise<Ymd> {
  "use cache";
  cacheLife({ stale: 240, revalidate: 30, expire: 60 });
  return todayIn(appTimeZone());
}
