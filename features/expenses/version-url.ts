import type { Ym } from "@/lib/dates";

export const versionUrl = (month: Ym) => `/api/version?month=${month}`;
