"use client";

import Link, { useLinkStatus } from "next/link";
import { useState, type ComponentProps } from "react";

// Next.js preloads every link in view, again after each save. That is mobile data for screens that are opened now and then.
export function IntentLink({ onPointerDown, children, ...props }: Omit<ComponentProps<typeof Link>, "prefetch">) {
  const [touched, setTouched] = useState(false);
  return (
    <Link
      {...props}
      prefetch={touched ? null : false}
      onPointerDown={(e) => {
        setTouched(true);
        onPointerDown?.(e);
      }}
    >
      {children}
      <Pending />
    </Link>
  );
}

/** Style the wait for the screen with has-[[data-pending]]: on the link. */
function Pending() {
  const { pending } = useLinkStatus();
  return <span aria-hidden hidden data-pending={pending || undefined} />;
}
