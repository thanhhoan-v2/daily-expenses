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
