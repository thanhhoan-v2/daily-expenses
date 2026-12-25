import type { CSSProperties } from "react";

/** Sets the color that the `text-spend` class reads. */
export const spendStyle = (color: string) => ({ "--spend": color }) as CSSProperties;
