import { Skeleton } from "@/components/ui/skeleton";

export function MonthSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="pt-safe">
      <div className="h-14" />
      <div className="flex flex-col gap-2 px-5 pt-4">
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-9 w-48" />
        <Skeleton className="mt-2 h-1.5 w-full" />
      </div>
      <Skeleton className="mx-4 mt-10 h-40 rounded-xl" />
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="pt-safe">
      <div className="h-14" />
      <Skeleton className="mx-auto mt-8 h-12 w-40" />
      <div className="mt-16 grid grid-cols-3 gap-2 px-4">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-[72px] rounded-lg" />
        ))}
      </div>
    </div>
  );
}
