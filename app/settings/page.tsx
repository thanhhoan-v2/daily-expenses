import { Suspense } from "react";
import { Receipt, ReceiptPaper } from "@/components/receipt";
import { Screen } from "@/components/screen";
import { SettingsHeader } from "@/features/settings/components/settings-header";
import { SettingsLoading } from "@/features/settings/components/settings-loading";
import { SettingsScreen } from "@/features/settings/screens/settings-screen";

export default function SettingsPage() {
  return (
    <Screen>
      <main className="pb-12">
        <Receipt>
          <ReceiptPaper>
            <SettingsHeader />
            <Suspense fallback={<SettingsLoading />}>
              <SettingsScreen />
            </Suspense>
          </ReceiptPaper>
        </Receipt>
      </main>
    </Screen>
  );
}
