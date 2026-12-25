"use client"

import * as React from "react"
import { cn } from "cn"
import { Collapsible as CollapsiblePrimitive } from "radix-ui"

const OpenContext = React.createContext(false)

function Collapsible({
  open,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Root> & { open: boolean }) {
  return (
    <OpenContext value={open}>
      <CollapsiblePrimitive.Root data-slot="collapsible" open={open} {...props} />
    </OpenContext>
  )
}

function CollapsibleTrigger({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>) {
  return (
    <CollapsiblePrimitive.CollapsibleTrigger
      data-slot="collapsible-trigger"
      {...props}
    />
  )
}

// A transition, not Radix's keyframes, so a second tap halfway turns around instead of jumping.
// It sits on an inner div because Radix switches transitions off on its own node while measuring.
function CollapsibleContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>) {
  const open = React.use(OpenContext)
  const [mounted, setMounted] = React.useState(open)
  const [toggled, setToggled] = React.useState(false)
  if (open && !mounted) {
    setMounted(true)
    setToggled(true)
  }

  return (
    <CollapsiblePrimitive.CollapsibleContent
      data-slot="collapsible-content"
      forceMount
      {...props}
    >
      {mounted && (
        <div
          inert={!open}
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget && !open) setMounted(false)
          }}
          className={cn(
            "grid grid-cols-1 transition-[grid-template-rows,opacity] duration-320 ease-(--ease-fold)",
            open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
            toggled && "starting:grid-rows-[0fr] starting:opacity-0",
            className
          )}
        >
          <div className="min-h-0 overflow-hidden">{children}</div>
        </div>
      )}
    </CollapsiblePrimitive.CollapsibleContent>
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
