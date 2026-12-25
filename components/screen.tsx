import { ViewTransition, type ReactNode } from "react";

export type ScreenMove = "sheet-open" | "sheet-close" | "forward" | "back";

const ENTER = { "sheet-open": "sheet-up", "sheet-close": "still", forward: "forward", back: "back", default: "none" };
const EXIT = { "sheet-open": "still", "sheet-close": "sheet-down", forward: "forward", back: "back", default: "none" };

export function Screen({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={ENTER} exit={EXIT} default="none">
      <div className="flex flex-1 flex-col">{children}</div>
    </ViewTransition>
  );
}
