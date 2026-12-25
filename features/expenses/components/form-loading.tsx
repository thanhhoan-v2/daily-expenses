import { Skeleton } from "@/components/ui/skeleton";

export function FormLoading() {
  return (
    <div role="status" aria-label="Loading the form" className="flex min-h-dvh flex-col bg-card px-4 pt-safe">
      <Skeleton className="ml-auto mt-24 h-12 w-48" />
      <div className="mt-2 border-b-2 border-foreground" />
      <Skeleton className="mt-20 h-10 w-full" />
      <div className="mt-12 grid grid-cols-3 gap-2">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-[72px]" />
        ))}
      </div>
    </div>
  );
}
