import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { SettingsHeader, SettingsScreen } from "@/features/settings/settings-screen";

export default function SettingsPage() {
  return (
    <main>
      <SettingsHeader />
      <Suspense fallback={<Skeleton className="mx-4 mt-4 h-48 rounded-xl" />}>
        <SettingsScreen />
      </Suspense>
    </main>
  );
}
