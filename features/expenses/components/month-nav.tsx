"use client";

import { createContext, startTransition, use, useOptimistic, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Ym } from "@/lib/dates";

export type MonthStep = -1 | 1;

type MonthNav = {
  target: Ym | null;
  lastStep: MonthStep | null;
  open: (month: Ym, url: string, step: MonthStep) => void;
};

const MonthNavContext = createContext<MonthNav>({ target: null, lastStep: null, open: () => {} });

export function MonthNavProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [target, setTarget] = useOptimistic<Ym | null>(null);
  const [lastStep, setLastStep] = useState<MonthStep | null>(null);

  const open = (month: Ym, url: string, step: MonthStep) => {
    setLastStep(step);
    startTransition(() => {
      setTarget(month);
      router.push(url);
    });
  };

  return <MonthNavContext value={{ target, lastStep, open }}>{children}</MonthNavContext>;
}

export const useMonthNav = () => use(MonthNavContext);

export function useOpeningMonth(shown: Ym): Ym | null {
  const { target } = useMonthNav();
  return target === shown ? null : target;
}
