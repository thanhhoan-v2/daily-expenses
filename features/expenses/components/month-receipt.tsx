"use client";

import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { CountUp } from "@/components/count-up";
import { Receipt, ReceiptPaper } from "@/components/receipt";
import { cn } from "@/lib/utils";
import { NO_CHANGE, receiptChange, type PrintedMonth, type ReceiptChange } from "../receipt-changes";

// Outlasts the slowest animation. Clearing the classes matters: Next.js hides and re-shows this screen, which replays them.
const SETTLE_MS = 1200;

let lastPrinted: PrintedMonth | null = null;

const ChangeContext = createContext<ReceiptChange>(NO_CHANGE);

/** Give it a key that changes with the content, so each change is compared with the receipt shown before. */
export function MonthReceipt({ month, total, ids, children }: PrintedMonth & { children: ReactNode }) {
  const [change, setChange] = useState(() => receiptChange(lastPrinted, { month, total, ids }));

  useEffect(() => {
    lastPrinted = { month, total, ids };
    const timer = setTimeout(() => setChange(NO_CHANGE), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [month, total, ids]);

  return (
    <ChangeContext value={change}>
      <Receipt>
        <div data-printing={change.reprint || undefined} className="flex min-h-0 flex-col">
          <ReceiptPaper className="flex min-h-0 flex-col pb-3">
            <div className={cn("flex min-h-0 flex-col", change.reprint && "animate-fade")}>{children}</div>
          </ReceiptPaper>
        </div>
      </Receipt>
    </ChangeContext>
  );
}

export function MonthTotal({ total }: { total: number }) {
  const { countFrom } = use(ChangeContext);
  return (
    <p className={cn("tnum whitespace-nowrap font-semibold tracking-tighter", total >= 100_000_000 ? "text-2xl" : "text-4xl")}>
      <CountUp value={total} from={countFrom} />
    </p>
  );
}

export function PrintedLine({ id, children }: { id: string; children: ReactNode }) {
  const { newIds } = use(ChangeContext);
  return <li className={cn(newIds.includes(id) && "animate-type")}>{children}</li>;
}
