"use client";

import { addTransitionType, startTransition, useActionState, type FormEvent } from "react";
import type { ScreenMove } from "@/components/screen";
import type { FormState } from "@/lib/result";
import { settled } from "@/lib/settled";

// Submits through a transition, not the action prop, so fields keep their values when the server returns an error.
export function useFormAction(
  action: (fd: FormData) => Promise<FormState>,
  {
    onSaved,
    move,
    before,
  }: {
    onSaved?: (fd: FormData) => void;
    move?: ScreenMove;
    before?: (fd: FormData) => string | null;
  } = {},
) {
  const [state, run, pending] = useActionState(async (_prev: FormState, fd: FormData) => {
    const invalid = before?.(fd);
    if (invalid) return { error: invalid };
    const next = await settled(action(fd));
    if (!next.error && onSaved) {
      // iOS keeps the keyboard open after a save, which would cover the toast.
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      onSaved(fd);
    }
    return next;
  }, { error: null });

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => {
      if (move) addTransitionType(move);
      run(fd);
    });
  };
  return { error: state.error, pending, onSubmit };
}
