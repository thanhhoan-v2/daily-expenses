import type { ReactNode } from "react";

/** Top bar: optional leading action, title, optional trailing action. Pads for the notch. */
export function PageHeader({ title, leading, trailing }: { title: ReactNode; leading?: ReactNode; trailing?: ReactNode }) {
  return (
    <header className="pt-safe">
      <div className="grid h-14 grid-cols-[44px_1fr_44px] items-center gap-2 px-2">
        <div>{leading}</div>
        <h1 className="truncate text-center text-base font-semibold">{title}</h1>
        <div>{trailing}</div>
      </div>
    </header>
  );
}
