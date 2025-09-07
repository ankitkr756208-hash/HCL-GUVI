'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BrainCircuit, Briefcase, Bot, ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { JOB_ROLES, INTERVIEW_MODES } from '@/lib/constants';
import type { InterviewMode } from '@/lib/types';

export function LandingPage() {
  const router = useRouter();
  const [jobRole, setJobRole] = useState('');
  const [interviewMode, setInterviewMode] = useState<InterviewMode>('Technical');
  const [error, setError] = useState('');

  const handleStartInterview = () => {
    if (!jobRole) {
      setError('Please select a job role to start.');
      return;
    }
    setError('');
    router.push(`/interview?role=${encodeURIComponent(jobRole)}&mode=${encodeURIComponent(interviewMode)}`);
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <div className="flex flex-col items-center text-center mb-8">
        <div className="bg-primary/10 p-3 rounded-full mb-4">
            <Bot className="h-10 w-10 text-primary" />
        </div>
        <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary">CareerCoachAI</h1>
        <p className="mt-2 text-lg text-muted-foreground max-w-2xl">
          Your personal AI-powered interview preparation coach. Practice, get feedback, and land your dream job.
        </p>
      </div>

      <Card className="w-full max-w-lg shadow-2xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Setup Your Mock Interview</CardTitle>
          <CardDescription>Choose your role and interview type to begin.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="grid gap-2">
            <Label htmlFor="job-role" className="font-semibold flex items-center">
              <Briefcase className="mr-2 h-4 w-4" />
              Job Role
            </Label>
            <Select onValueChange={setJobRole} value={jobRole}>
              <SelectTrigger id="job-role" className="w-full">
                <SelectValue placeholder="Select a role..." />
              </SelectTrigger>
              <SelectContent>
                {JOB_ROLES.map((role) => (
                  <SelectItem key={role} value={role}>
                    {role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {error && <p className="text-sm text-destructive mt-1">{error}</p>}
          </div>

          <div className="grid gap-2">
            <Label className="font-semibold flex items-center">
              <BrainCircuit className="mr-2 h-4 w-4" />
              Interview Mode
            </Label>
            <RadioGroup defaultValue="Technical" onValueChange={(value) => setInterviewMode(value as InterviewMode)} className="flex gap-4 pt-2">
              {INTERVIEW_MODES.map((mode) => (
                 <div key={mode} className="flex items-center space-x-2">
                    <RadioGroupItem value={mode} id={mode.toLowerCase()} />
                    <Label htmlFor={mode.toLowerCase()}>{mode}</Label>
                 </div>
              ))}
            </RadioGroup>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleStartInterview} className="w-full font-bold bg-accent hover:bg-accent/90 text-accent-foreground">
            Start Interview
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
      <footer className="mt-8 text-sm text-muted-foreground">
        <p>Built with Next.js and Generative AI.</p>
      </footer>
    </main>
  );
}
