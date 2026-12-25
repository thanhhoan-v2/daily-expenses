import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";

export function SettingsHeader() {
  return (
    <div className="-mx-3 pb-3">
      <PageHeader
        title="Settings"
        leading={
          <Button asChild variant="ghost" size="icon-lg">
            <Link href="/" transitionTypes={["swap"]} aria-label="Back">
              <ChevronLeft />
            </Link>
          </Button>
        }
      />
    </div>
  );
}
