"use client";

import { useEffect } from "react";
import { useOffline } from "next/offline";
import { toast } from "sonner";

const say = () => toast.error("No connection. Waiting to reconnect.", { id: "offline", duration: 4000 });

export function OfflineToast() {
  const offline = useOffline();

  useEffect(() => {
    if (!offline) return;
    say();
    // Not kept on screen: at the bottom it would cover Add expense and the month arrows.
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("a[href], button[type=submit], [data-saves]")) say();
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      toast.dismiss("offline");
    };
  }, [offline]);

  return null;
}
