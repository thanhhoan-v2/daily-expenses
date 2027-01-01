import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono } from "next/font/google";
import { OfflineToast } from "@/components/offline-toast";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  weight: ["400", "500", "600"],
  subsets: ["latin", "vietnamese"],
});

export const metadata: Metadata = {
  title: "Expenses",
  description: "Log what you spend each day.",
  appleWebApp: { capable: true, title: "Expenses", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e6e6e6" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={plexMono.variable}>
      <body className="min-h-dvh">
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">{children}</div>
        <OfflineToast />
        <Toaster position="bottom-center" duration={2000} mobileOffset={{ left: 0, right: 0, bottom: "calc(env(safe-area-inset-bottom, 0px) + 16px)" }} />
      </body>
    </html>
  );
}
