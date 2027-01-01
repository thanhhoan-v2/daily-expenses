export type Ymd = string; // YYYY-MM-DD
export type Ym = string; // YYYY-MM

const YM = /^(\d{4})-(0[1-9]|1[0-2])$/;
const YMD = /^(\d{4})-(\d{2})-(\d{2})$/;

export function todayIn(timeZone: string, now: Date = new Date()): Ymd {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function parseMonth(v: unknown): Ym | null {
  return typeof v === "string" && YM.test(v) ? v : null;
}

export function isYmd(v: unknown): v is Ymd {
  if (typeof v !== "string") return false;
  const m = YMD.exec(v);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}

export const monthOf = (d: Ymd): Ym => d.slice(0, 7);

export function shiftMonth(ym: Ym, delta: number): Ym {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** Half-open range [start, end) of the month's days. */
export function monthRange(ym: Ym): { start: Ymd; end: Ymd } {
  return { start: `${ym}-01`, end: `${shiftMonth(ym, 1)}-01` };
}

const utc = (d: Ymd) => new Date(`${d}T00:00:00Z`);

export function formatMonth(ym: Ym): string {
  return new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    utc(`${ym}-01`),
  );
}

export function formatDay(d: Ymd, today: Ymd, withYear = d.slice(0, 4) !== today.slice(0, 4)): string {
  if (d === today) return "Today";
  const yesterday = new Date(utc(today).getTime() - 86_400_000).toISOString().slice(0, 10);
  if (d === yesterday) return "Yesterday";
  // Built from parts so "Tue 8 Dec" and "Wed 31 Dec 2025" read the same way (Intl adds a comma only with a year).
  const parts = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(withYear && { year: "numeric" }),
    timeZone: "UTC",
  }).formatToParts(utc(d));
  return parts
    .filter((p) => p.type !== "literal")
    .map((p) => p.value)
    .join(" ");
}

export function monthGrid(ym: Ym): { blanks: number; days: Ymd[] } {
  const first = utc(`${ym}-01`);
  const [y, m] = ym.split("-").map(Number);
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return {
    blanks: (first.getUTCDay() + 6) % 7,
    days: Array.from({ length: count }, (_, i) => `${ym}-${String(i + 1).padStart(2, "0")}`),
  };
}
