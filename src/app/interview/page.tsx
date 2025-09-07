import { Suspense } from 'react';
import { InterviewChat } from '@/components/interview-chat';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

function InterviewChatSkeleton() {
  return (
    <div className="flex flex-col h-full p-4">
      <div className="flex items-start gap-4">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <div className="flex-grow" />
      <div className="flex items-center gap-2">
        <Skeleton className="h-10 flex-grow" />
        <Skeleton className="h-10 w-20" />
      </div>
    </div>
  )
}

export default function InterviewPage() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <Card className="h-full w-full max-w-4xl md:h-[90vh] md:shadow-2xl">
        <CardContent className="h-full p-0">
          <Suspense fallback={<InterviewChatSkeleton />}>
            <InterviewChat />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
