import { Skeleton } from "@/components/ui/skeleton";

export function MonthTextLoading() {
  return (
    <div role="status" aria-label="Loading your month" className="flex min-h-dvh flex-col gap-3 bg-card px-4 pb-4 pt-safe">
      <Skeleton className="mx-auto mt-4 h-6 w-36" />
      <Skeleton className="mt-6 flex-1" />
      <Skeleton className="h-12" />
    </div>
  );
}
