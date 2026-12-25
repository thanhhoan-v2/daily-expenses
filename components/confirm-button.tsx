"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

/** A destructive button that asks for a second tap instead of a dialog. */
export function ConfirmButton({
  label,
  confirmLabel,
  onConfirm,
  disabled,
}: {
  label: string;
  confirmLabel: string;
  onConfirm: () => void;
  disabled?: boolean;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);

  return (
    <Button
      type="button"
      variant={armed ? "destructive" : "ghost"}
      disabled={disabled}
      onClick={() => (armed ? onConfirm() : setArmed(true))}
      className="text-destructive"
    >
      <span key={String(armed)} className="animate-fade">
        {armed ? confirmLabel : label}
      </span>
    </Button>
  );
}
