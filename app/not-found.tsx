import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";

export default function NotFound() {
  return (
    <Empty className="pt-24">
      <EmptyHeader>
        <EmptyTitle className="text-base">Nothing here</EmptyTitle>
        <EmptyDescription>The expense may have been deleted.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild variant="outline">
          <Link href="/">Back to expenses</Link>
        </Button>
      </EmptyContent>
    </Empty>
  );
}
