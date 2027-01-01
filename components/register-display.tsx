import type { ReactNode } from "react";
import { DotMatrix } from "@/components/dot-matrix";
import { Receipt, ReceiptPaper, LoadingRows } from "@/components/receipt";

/** The cash register's display the paper hangs from. Dark in both themes. */
export function RegisterDisplay({ label, aside, loading, children }: { label?: ReactNode; aside?: ReactNode; loading?: boolean; children: ReactNode }) {
  return (
    <div className="relative z-10 shrink-0 rounded-lg bg-display px-4 pb-3.5 pt-3 text-display-muted ring-1 ring-inset ring-display-edge">
      <div className="tnum flex h-5 items-center justify-between gap-3 text-[13px]">
        <p className="min-w-0 truncate">{label}</p>
        {loading ? <span aria-hidden className="size-1.5 shrink-0 animate-blink rounded-full bg-display-foreground" /> : <p className="shrink-0">{aside}</p>}
      </div>
      <div className="pt-2">{children}</div>
    </div>
  );
}

export function HomeLoading() {
  return (
    <div role="status" aria-label="Loading your month">
      <Receipt
        head={
          <RegisterDisplay loading>
            <DotMatrix value={null} />
          </RegisterDisplay>
        }
      >
        <ReceiptPaper>
          <LoadingRows count={6} />
        </ReceiptPaper>
      </Receipt>
    </div>
  );
}
