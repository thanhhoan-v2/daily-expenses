import { CloseButton } from "@/components/close-button";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";

export function FormLoading({ title }: { title: string }) {
  return (
    <div role="status" aria-label="Loading the form" className="flex min-h-dvh flex-col bg-card pt-safe">
      <div className="px-1">
        <PageHeader title={title} leading={<CloseButton />} />
      </div>
      <div className="px-4">
        <Skeleton className="ml-auto mt-10 h-12 w-48" />
        <div className="mt-2 border-b-2 border-foreground" />
        <Skeleton className="mt-20 h-10 w-full" />
        <div className="mt-12 grid grid-cols-3 gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-[72px]" />
          ))}
        </div>
      </div>
    </div>
  );
}
