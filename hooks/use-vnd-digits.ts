"use client";

import { useState } from "react";
import { formatDigits } from "@/lib/money";

// 12 digits stays under MAX_VND, so a field can't hold an amount the server rejects.
const MAX_DIGITS = 12;

/** Digits-only state for a dong amount, with its dot-grouped display ("35.000"). */
export function useVndDigits(initial: number | null) {
  const [digits, setDigits] = useState(initial ? String(initial) : "");
  const set = (raw: string) => setDigits(raw.replace(/\D/g, "").replace(/^0+/, "").slice(0, MAX_DIGITS));
  return { digits, display: digits ? formatDigits(Number(digits)) : "", set };
}
