"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";

const EVERY_MS = 5000;
const IDLE_MS = 120_000;

/** The version on the server, or null without a connection. The reply has no body when it is still `have`, to save mobile data. */
async function fetchVersion(url: string, have: string): Promise<string | null> {
  try {
    const res = await fetch(`${url}&have=${have}`, { cache: "no-store", signal: AbortSignal.timeout(EVERY_MS - 500) });
    if (res.status === 204) return have;
    const body = (await res.json()) as { version?: unknown };
    return typeof body.version === "string" ? body.version : null;
  } catch {
    return null;
  }
}

/**
 * Reloads the screen when the version on the server is no longer the one shown: every 5 seconds while the app is in use,
 * and at once on coming back to it. Pauses when hidden or untouched for 2 minutes.
 * Asking first matters offline too: router.refresh() without a connection leaves the app for the browser's error page.
 */
export function useAutoReload(url: string, version: string) {
  const router = useRouter();
  const handled = useRef(version);

  useEffect(() => {
    handled.current = version;
    let busy = false;
    let lastTouch = Date.now();
    const check = async () => {
      if (busy || document.hidden) return;
      busy = true;
      const latest = await fetchVersion(url, handled.current);
      busy = false;
      if (!latest || latest === handled.current) return;
      handled.current = latest;
      router.refresh();
    };
    const tick = () => {
      if (Date.now() - lastTouch < IDLE_MS) void check();
    };
    const onTouch = () => {
      const wasIdle = Date.now() - lastTouch >= IDLE_MS;
      lastTouch = Date.now();
      if (wasIdle) void check();
    };
    const onVisible = () => {
      if (document.hidden) return;
      lastTouch = Date.now();
      void check();
    };
    // Back from another screen: this one may come from the phone's memory. A fresh page load needs no check.
    if (performance.now() > EVERY_MS) void check();
    const timer = setInterval(tick, EVERY_MS);
    document.addEventListener("visibilitychange", onVisible);
    document.addEventListener("pointerdown", onTouch);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      document.removeEventListener("pointerdown", onTouch);
    };
  }, [router, url, version]);
}

/** Downloads the screen again only if it changed. Resolves to false without a connection. */
export function useReload(url: string, version: string) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const reload = async () => {
    const latest = await fetchVersion(url, version);
    if (latest === null) return false;
    if (latest !== version) startTransition(() => router.refresh());
    return true;
  };
  return { reload, pending };
}
