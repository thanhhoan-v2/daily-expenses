import { ReceiptRule } from "@/components/receipt";
import { Skeleton } from "@/components/ui/skeleton";

export function SettingsLoading() {
  return (
    <div role="status" aria-label="Loading settings">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="mt-3 h-10 w-full" />
      <Skeleton className="ml-auto mt-14 h-10 w-32" />
      <ReceiptRule tone="blue" />
      <Skeleton className="h-5 w-28" />
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex h-14 items-center gap-2.5">
          <Skeleton className="size-9" />
          <Skeleton className="h-4 w-32" />
        </div>
      ))}
    </div>
  );
}
