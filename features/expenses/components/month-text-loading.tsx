import { CloseButton } from "@/components/close-button";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";

export function MonthTextLoading() {
  return (
    <div role="status" aria-label="Loading your month" className="flex min-h-dvh flex-col bg-card pb-4 pt-safe">
      <div className="px-1">
        <PageHeader title={<Skeleton className="mx-auto h-6 w-36" />} leading={<CloseButton />} />
      </div>
      <div className="flex flex-1 flex-col gap-3 px-4 pt-2">
        <Skeleton className="flex-1" />
        <Skeleton className="h-12" />
      </div>
    </div>
  );
}
