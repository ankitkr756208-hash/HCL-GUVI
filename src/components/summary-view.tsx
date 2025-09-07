'use client';

import { useState, useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Trophy, Zap, ShieldCheck, BarChart, ArrowLeft } from 'lucide-react';

import type { InterviewData } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { getSummaryReport } from '@/lib/actions';
import { Skeleton } from './ui/skeleton';

export function SummaryView() {
  const router = useRouter();
  const { toast } = useToast();
  const [interviewData, setInterviewData] = useState<InterviewData | null>(null);
  const [summaryReport, setSummaryReport] = useState<string | null>(null);
  const [averageScore, setAverageScore] = useState(0);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const data = localStorage.getItem('interviewData');
    if (!data) {
      toast({
        title: 'Error',
        description: 'No interview data found. Redirecting to home.',
        variant: 'destructive',
      });
      router.push('/');
      return;
    }

    const parsedData: InterviewData = JSON.parse(data);
    setInterviewData(parsedData);

    const userMessages = parsedData.conversation.filter(
      (msg) => msg.role === 'user' && msg.evaluation
    );
    const totalScore = userMessages.reduce((sum, msg) => sum + (msg.evaluation?.score || 0), 0);
    const avg = userMessages.length > 0 ? totalScore / userMessages.length : 0;
    setAverageScore(avg);

    const transcript = parsedData.conversation
      .map((msg) => `${msg.role === 'user' ? 'Candidate' : 'Interviewer'}: ${msg.content}`)
      .join('\n');
      
    startTransition(async () => {
      try {
        const report = await getSummaryReport(transcript, parsedData.jobRole, parsedData.interviewMode);
        setSummaryReport(report.summaryReport);
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to generate summary report.',
          variant: 'destructive',
        });
        setSummaryReport('');
      }
    });

  }, [router, toast]);
  
  if (!interviewData) {
    return null;
  }

  const strengths = summaryReport?.split('Areas for Improvement:')[0]?.replace('Strengths:', '').trim();
  const improvements = summaryReport?.split('Areas for Improvement:')[1]?.trim();

  return (
    <Card className="w-full max-w-4xl shadow-2xl">
      <CardHeader className="text-center border-b p-6">
        <div className="flex justify-center mb-4">
            <div className="bg-primary/10 p-3 rounded-full">
                <Trophy className="h-10 w-10 text-primary" />
            </div>
        </div>
        <CardTitle className="font-headline text-3xl md:text-4xl">Interview Performance Report</CardTitle>
        <p className="text-muted-foreground pt-2">For {interviewData.jobRole} ({interviewData.interviewMode})</p>
      </CardHeader>
      <CardContent className="p-6 md:p-8 space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline text-2xl">
              <BarChart className="text-primary" />
              Overall Score
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-lg font-medium">Your Score</p>
              <p className="font-headline text-3xl font-bold text-primary">
                {averageScore.toFixed(1)} <span className="text-lg font-body font-normal text-muted-foreground">/ 10</span>
              </p>
            </div>
            <Progress value={averageScore * 10} className="h-3" />
            <p className="text-sm text-muted-foreground">This is the average score from all your answers.</p>
          </CardContent>
        </Card>
        
        {isPending || summaryReport === null ? (
            <div className="space-y-6">
                <div className="space-y-2"><Skeleton className="h-6 w-1/4" /><Skeleton className="h-20 w-full" /></div>
                <div className="space-y-2"><Skeleton className="h-6 w-1/4" /><Skeleton className="h-20 w-full" /></div>
            </div>
        ) : (
            <div className="grid md:grid-cols-2 gap-6">
                 <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 font-headline text-xl text-green-800 dark:text-green-300">
                            <ShieldCheck /> Strengths
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="text-green-700 dark:text-green-400 prose-sm">
                       {strengths || "Could not determine strengths from report."}
                    </CardContent>
                </Card>
                <Card className="bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 font-headline text-xl text-amber-800 dark:text-amber-300">
                            <Zap /> Areas for Improvement
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="text-amber-700 dark:text-amber-400 prose-sm">
                        {improvements || "Could not determine areas for improvement from report."}
                    </CardContent>
                </Card>
            </div>
        )}

        <div className="text-center pt-4">
          <Button onClick={() => {
            localStorage.removeItem('interviewData');
            router.push('/');
          }}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Start New Interview
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
