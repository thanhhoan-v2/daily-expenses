"use client";

import { useState } from "react";
import { formatDigits } from "@/lib/money";

// Up to 999 billion dong: ten digits would not fit the amount field.
const MAX_DIGITS = 9;

/** Thousands of dong typed as digits. Print `suffix` beside the field, so 45 reads 45.000 ₫. */
export function useVndDigits(initial: number | null) {
  const [digits, setDigits] = useState(initial ? String(initial) : "");
  const set = (raw: string) => setDigits(raw.replace(/\D/g, "").replace(/^0+/, "").slice(0, MAX_DIGITS));
  return { digits, display: digits ? formatDigits(Number(digits)) : "", suffix: digits ? ".000 ₫" : "₫", set };
}
