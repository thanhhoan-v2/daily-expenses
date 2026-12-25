// Amounts are stored in thousands of dong (45 = 45.000 ₫), the way the user logs them. Only this file knows that.
const DONG_PER_UNIT = 1000;
const MAX_UNITS = 1_000_000_000_000;

/** Digits as typed in a field whose ".000 ₫" is printed beside it. */
export function parseVnd(input: string): number | null {
  const digits = input.replace(/\D/g, "");
  if (!digits) return null;
  const n = Number(digits);
  if (!Number.isSafeInteger(n) || n <= 0 || n > MAX_UNITS) return null;
  return n;
}

const currency = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });
const grouped = new Intl.NumberFormat("vi-VN");

export const formatVnd = (n: number) => currency.format(n * DONG_PER_UNIT);
/** Full amount without the sign: 45 is "45.000". */
export const formatAmount = (n: number) => grouped.format(n * DONG_PER_UNIT);
/** The stored number itself, for fields that print ".000" beside it. */
export const formatDigits = (n: number) => grouped.format(n);

const SUFFIXES: Record<string, number> = { k: 1_000, tr: 1_000_000, m: 1_000_000 };

// A bare number under 10.000 is thousands (45, 1800). Written in full (45.000, 45000, 9000đ) it is dong, rounded to a thousand.
export function parseShortVnd(input: string): number | null {
  const s = input.toLowerCase();
  // Shortcuts may group a long number: 1.250k is 1250k.
  const short = /^(\d+)(?:[.,](\d{1,2}))?(k|tr|m)$/.exec(s.replace(/^(\d{1,3})[.,](\d{3})k$/, "$1$2k")) ?? /^(\d+)()(k|tr|m)(\d{1,3})$/.exec(s);
  if (short) {
    const size = SUFFIXES[short[3]];
    const thousandths = Number((short[4] ?? short[2] ?? "").padEnd(3, "0"));
    return fromDong(Number(short[1]) * size + (thousandths * size) / 1000);
  }
  const plain = /^(\d+|\d{1,3}(?:[.,]\d{3})+)(đ|₫|d)?$/.exec(s);
  if (!plain) return null;
  const n = Number(plain[1].replace(/\D/g, ""));
  const inDong = plain[2] !== undefined || /\D/.test(plain[1]) || n >= 10_000;
  return inDong ? fromDong(n) : parseVnd(plain[1]);
}

function fromDong(dong: number): number | null {
  if (dong <= 0) return null;
  const n = Math.max(1, Math.round(dong / DONG_PER_UNIT));
  return n <= MAX_UNITS ? n : null;
}

/** Shorthand that parseShortVnd reads back to the same amount: 45k, 1tr2. */
export function formatShortVnd(n: number): string {
  if (n < 1000) return `${n}k`;
  const rest = String(n % 1000).padStart(3, "0").replace(/0+$/, "");
  return `${Math.floor(n / 1000)}tr${rest}`;
}

// Rounded to fit a calendar cell, so never use it where the exact amount matters.
export function formatCompactVnd(n: number): string {
  if (n < 1000) return `${n}k`;
  const [size, name] = Math.round(n / 100) < 10_000 ? [1000, "tr"] : [1_000_000, "tỷ"];
  const tenths = Math.round(n / (size / 10));
  return `${Math.floor(tenths / 10)}${name}${tenths % 10 || ""}`;
}
