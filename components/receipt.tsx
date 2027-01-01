import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Paper hanging from a printer slot, or from `head`. */
export function Receipt({ children, head, className }: { children: ReactNode; head?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-h-0 flex-col px-3 pt-[calc(env(safe-area-inset-top,0px)+12px)]", className)}>
      {head ?? <div aria-hidden className="relative z-10 h-3.5 shrink-0 rounded-full bg-slot" />}
      <div className="-mt-[7px] flex min-h-0 flex-col overflow-hidden px-2">{children}</div>
    </div>
  );
}

export function ReceiptPaper({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("receipt-torn bg-card px-4 pb-10 pt-4 text-card-foreground", className)}>{children}</div>;
}

export function ReceiptRule({ tone, className }: { tone: "blue" | "amber"; className?: string }) {
  return <hr className={cn("my-5 border-t-2 border-dashed", tone === "blue" ? "border-rule-blue" : "border-rule-amber", className)} />;
}

export function Leader({ className }: { className?: string }) {
  return <span aria-hidden className={cn("mx-1.5 min-w-3 flex-1 -translate-y-1 self-end border-b-2 border-dotted", className)} />;
}

const LOADING_ROWS = ["w-28", "w-20", "w-36"];

export function LoadingRows({ count }: { count: number }) {
  return (
    <div aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex h-12 items-center">
          <Skeleton className={cn("h-3.5 animate-none", LOADING_ROWS[i % LOADING_ROWS.length])} />
          <Leader className="translate-y-1.5 self-center" />
          <Skeleton className="h-3.5 w-16 animate-none" />
        </div>
      ))}
    </div>
  );
}
