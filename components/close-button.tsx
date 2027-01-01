"use client";

import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

/** For a screen that is still loading and so has no address to go back to yet. */
export function CloseButton() {
  const router = useRouter();
  return (
    <Button type="button" variant="ghost" size="icon-lg" aria-label="Close" onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}>
      <X />
    </Button>
  );
}
