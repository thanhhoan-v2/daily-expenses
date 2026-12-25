// VND has no minor unit, so amounts are whole dong stored as integers.
export const MAX_VND = 1_000_000_000_000;

export function parseVnd(input: string): number | null {
  const digits = input.replace(/\D/g, "");
  if (!digits) return null;
  const n = Number(digits);
  if (!Number.isSafeInteger(n) || n <= 0 || n > MAX_VND) return null;
  return n;
}

const currency = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });
const grouped = new Intl.NumberFormat("vi-VN");

export const formatVnd = (n: number) => currency.format(n);
export const formatDigits = (n: number) => grouped.format(n);

const UNITS: Record<string, number> = { k: 1_000, tr: 1_000_000, m: 1_000_000 };

export function parseShortVnd(input: string): number | null {
  const s = input.toLowerCase();
  const short = /^(\d+)(?:[.,](\d{1,2}))?(k|tr|m)$/.exec(s) ?? /^(\d+)()(k|tr|m)(\d{1,3})$/.exec(s);
  if (short) {
    const unit = UNITS[short[3]];
    const thousandths = Number((short[4] ?? short[2] ?? "").padEnd(3, "0"));
    return parseVnd(String(Number(short[1]) * unit + (thousandths * unit) / 1000));
  }
  const plain = /^(\d+|\d{1,3}(?:[.,]\d{3})+)(đ|₫|d)?$/.exec(s);
  return plain ? parseVnd(plain[1]) : null;
}

export function formatShortVnd(n: number): string {
  if (n % 1000 !== 0) return formatDigits(n);
  if (n < 1_000_000) return `${n / 1000}k`;
  const rest = String((n % 1_000_000) / 1000).padStart(3, "0").replace(/0+$/, "");
  return `${Math.floor(n / 1_000_000)}tr${rest}`;
}

// Rounded to fit a calendar cell, so never use it where the exact amount matters.
export function formatCompactVnd(n: number): string {
  if (n < 1000) return String(n);
  if (n < 9950) {
    const hundreds = Math.round(n / 100);
    return `${Math.floor(hundreds / 10)}k${hundreds % 10 || ""}`;
  }
  const thousands = Math.round(n / 1000);
  if (thousands < 1000) return `${thousands}k`;
  const [unit, name] = Math.round(n / 100_000) < 10_000 ? [1_000_000, "tr"] : [1_000_000_000, "tỷ"];
  const tenths = Math.round(n / (unit / 10));
  return `${Math.floor(tenths / 10)}${name}${tenths % 10 || ""}`;
}
