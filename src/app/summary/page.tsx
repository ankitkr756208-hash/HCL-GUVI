import { Suspense } from 'react';
import { SummaryView } from '@/components/summary-view';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

function SummarySkeleton() {
  return (
    <Card className="w-full max-w-4xl shadow-2xl">
      <div className="p-8 space-y-8">
        <Skeleton className="h-10 w-3/4 mx-auto" />
        <div className="space-y-4">
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-20 w-full" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-20 w-full" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    </Card>
  )
}

export default function SummaryPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Suspense fallback={<SummarySkeleton />}>
          <SummaryView />
        </Suspense>
    </div>
  );
}
