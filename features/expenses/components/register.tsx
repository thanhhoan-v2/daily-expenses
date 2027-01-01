"use client";

import { createContext, use, useState, type ReactNode } from "react";
import { monthOf, type Ym, type Ymd } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { typeKey } from "../keypad";
import { daysInCategory, type CategoryTotal, type DayGroup } from "../summary";

type Register = {
  day: Ymd | null;
  pickDay: (day: Ymd | null) => void;
  categoryId: string | null;
  pickCategory: (id: string | null) => void;
  adding: boolean;
  setAdding: (open: boolean) => void;
  digits: string;
  press: (key: string) => void;
  clear: () => void;
};

const RegisterContext = createContext<Register | null>(null);

/** What the display, the receipt and the keypad of home share. It outlives the receipt, which is made anew after each save. */
export function RegisterProvider({ children }: { children: ReactNode }) {
  const [day, pickDay] = useState<Ymd | null>(null);
  const [categoryId, pickCategory] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [digits, setDigits] = useState("");
  const press = (key: string) => setDigits((d) => typeKey(d, key));
  const clear = () => setDigits("");
  return (
    <RegisterContext value={{ day, pickDay, categoryId, pickCategory, adding, setAdding, digits, press, clear }}>{children}</RegisterContext>
  );
}

export function useRegister(): Register {
  const register = use(RegisterContext);
  if (!register) throw new Error("useRegister needs a RegisterProvider");
  return register;
}

/** The picked day when it belongs to the month on screen. */
export function usePickedDay(month: Ym | undefined): Ymd | null {
  const { day } = useRegister();
  return day && monthOf(day) === month ? day : null;
}

/** The days that are left after the picked day and category. The keypad shows every category, so a new expense is always seen. */
export function useShownDays(month: Ym, days: DayGroup[], totals: CategoryTotal[]) {
  const register = useRegister();
  const day = usePickedDay(month);
  const picked = register.adding ? null : register.categoryId;
  const categoryId = totals.some((t) => t.categoryId === picked) ? picked : null;
  const categoryDays = daysInCategory(days, categoryId);
  return { day, categoryId, categoryDays, shown: day ? categoryDays.filter((d) => d.day === day) : categoryDays };
}

export function HomeMain({ children }: { children: ReactNode }) {
  const { adding } = useRegister();
  return (
    <main
      className={cn(
        "flex flex-col tall:h-dvh",
        adding ? "pb-[calc(316px+env(safe-area-inset-bottom,0px))]" : "pb-[calc(84px+env(safe-area-inset-bottom,0px))]",
      )}
    >
      {children}
    </main>
  );
}
