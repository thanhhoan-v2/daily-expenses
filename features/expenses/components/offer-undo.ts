import { startTransition } from "react";
import { toast } from "sonner";
import { settled } from "@/lib/settled";
import { restoreExpenseAction } from "../actions";
import type { Expense } from "../types";

// Raised above Add expense and the month arrows, which stay usable while it shows.
const ABOVE_BAR = { duration: 6000, style: { marginBottom: 64 } };

export function offerUndo(deleted: Expense) {
  const undo = () =>
    startTransition(async () => {
      const { error } = await settled(restoreExpenseAction(deleted));
      if (error === null) toast.success("Expense restored");
      else toast.error(error, { ...ABOVE_BAR, action: { label: "Try again", onClick: undo } });
    });
  toast.success("Expense deleted", { ...ABOVE_BAR, action: { label: "Undo", onClick: undo } });
}
