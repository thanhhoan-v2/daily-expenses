"use client";

import { useState } from "react";
import { RotateCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useReload } from "@/hooks/use-reload";
import type { Ym } from "@/lib/dates";
import { versionUrl } from "../version-url";

const TURN_MS = 600;

export function ReloadButton({ month, version }: { month: Ym; version: string }) {
  const { reload, pending } = useReload(versionUrl(month), version);
  const [turning, setTurning] = useState(false);

  const onClick = async () => {
    setTurning(true);
    // At least one full turn, so a fast reload is still seen.
    const [ok] = await Promise.all([reload(), new Promise((done) => setTimeout(done, TURN_MS))]);
    setTurning(false);
    if (!ok) toast.error("Couldn't reload. Check your connection and try again.");
  };

  return (
    <Button type="button" variant="ghost" size="icon-lg" aria-label="Reload" disabled={turning || pending} onClick={onClick} className="-mr-3 disabled:opacity-100">
      <RotateCw className={turning || pending ? "animate-[spin_600ms_linear_infinite]" : undefined} />
    </Button>
  );
}
