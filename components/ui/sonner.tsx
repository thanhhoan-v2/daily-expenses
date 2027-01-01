"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
          fontFamily: "inherit",
        } as React.CSSProperties
      }
      toastOptions={{
        // Inline because Sonner stretches toasts to full width on phones.
        style: { width: "fit-content", maxWidth: "calc(100% - 32px)", marginInline: "auto", padding: "10px 14px" },
        classNames: {
          toast: "cn-toast",
          // Sonner draws it 24px tall; the margins take back the height so the toast stays a small pill.
          actionButton: "-my-2.5! -mr-3.5! h-11! px-4! text-sm! font-semibold!",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
