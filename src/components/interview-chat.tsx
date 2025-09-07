'use client';

import { useState, useEffect, useRef, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Send, Loader2, Bot } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { getInterviewQuestions, getResponseEvaluation } from '@/lib/actions';
import type { InterviewMode, Message } from '@/lib/types';
import { ChatMessage } from './chat-message';
import { ScrollArea } from './ui/scroll-area';
import { Avatar, AvatarFallback } from './ui/avatar';

export function InterviewChat() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [questions, setQuestions] = useState<string[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [isPending, startTransition] = useTransition();

  const jobRole = searchParams.get('role') || '';
  const interviewMode = (searchParams.get('mode') as InterviewMode) || 'Technical';

  useEffect(() => {
    if (!jobRole || !interviewMode) {
      toast({
        title: 'Error',
        description: 'Missing interview details. Redirecting to home.',
        variant: 'destructive',
      });
      router.push('/');
      return;
    }

    startTransition(async () => {
      try {
        const timestamp = Date.now();
        setMessages([
          {
            id: `init-${timestamp}`,
            role: 'bot',
            content: `Hello! I'm CareerCoachAI. I'll be your interviewer today for the ${jobRole} position (${interviewMode} interview). Let's get started.`,
          },
        ]);
        const { questions: generatedQuestions } = await getInterviewQuestions(jobRole, interviewMode);
        if (!generatedQuestions || generatedQuestions.length === 0) {
          throw new Error('Failed to generate questions.');
        }
        setQuestions(generatedQuestions);
        setMessages((prev) => [
          ...prev,
          {
            id: `q-0-${timestamp}`,
            role: 'bot',
            content: generatedQuestions[0],
          },
        ]);
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Could not start the interview. Please try again.',
          variant: 'destructive',
        });
        router.push('/');
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobRole, interviewMode, router]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
      if (viewport) {
        viewport.scrollTo({
          top: viewport.scrollHeight,
          behavior: 'smooth',
        });
      }
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isPending) return;

    const currentQuestion = questions[currentQuestionIndex];
    const userMessage: Message = {
      id: `u-${currentQuestionIndex}-${Date.now()}`,
      role: 'user',
      content: userInput,
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setUserInput('');

    startTransition(async () => {
      try {
        const evaluation = await getResponseEvaluation(
          currentQuestion,
          userMessage.content as string,
          jobRole,
          interviewMode
        );

        const userMessageWithEval = { ...userMessage, evaluation };
        const messagesWithEval = newMessages.map(m => m.id === userMessage.id ? userMessageWithEval : m);
        setMessages(messagesWithEval);

        const nextQuestionIndex = currentQuestionIndex + 1;
        if (nextQuestionIndex < questions.length) {
            setCurrentQuestionIndex(nextQuestionIndex);
            const nextBotMessage: Message = {
                id: `q-${nextQuestionIndex}-${Date.now()}`,
                role: 'bot',
                content: questions[nextQuestionIndex],
            };
            setMessages((prev) => [...prev, nextBotMessage]);
        } else {
            const endBotMessage: Message = {
                id: `end-${Date.now()}`,
                role: 'bot',
                content: "That's all the questions I have. Great job! I'm now generating your summary report.",
            };
            const finalMessages = [...messagesWithEval, endBotMessage];
            setMessages(finalMessages);
            
            setTimeout(() => {
                const interviewData = {
                    jobRole,
                    interviewMode,
                    questions,
                    conversation: finalMessages,
                };
                localStorage.setItem('interviewData', JSON.stringify(interviewData));
                router.push('/summary');
            }, 2000);
        }
      } catch (error) {
        toast({
            title: 'Evaluation Error',
            description: 'Could not evaluate your response. Please try again.',
            variant: 'destructive',
        });
        setUserInput(userMessage.content as string);
        setMessages((prev) => prev.filter(msg => msg.id !== userMessage.id));
      }
    });
  };

  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b">
        <h2 className="font-headline text-xl font-bold text-primary">{jobRole}</h2>
        <p className="text-sm text-muted-foreground">{interviewMode} Interview</p>
      </header>
      <ScrollArea className="flex-grow p-4" ref={scrollAreaRef}>
        <div className="space-y-6">
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          {isPending && messages.length > 0 && messages[messages.length-1].role === 'user' && (
             <div className="flex items-start gap-4 justify-start">
                <Avatar className="h-10 w-10 border-2 border-primary">
                    <AvatarFallback className="bg-primary/10 text-primary"><Bot /></AvatarFallback>
                </Avatar>
                <div className="flex items-center gap-2 bg-muted p-4 rounded-lg">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <p className="text-muted-foreground text-sm">Evaluating your answer...</p>
                </div>
             </div>
          )}
        </div>
      </ScrollArea>
      <div className="p-4 border-t bg-background">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Textarea
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder={currentQuestionIndex >= questions.length && questions.length > 0 ? "Interview finished. Redirecting..." : "Type your answer here..."}
            className="flex-grow resize-none"
            rows={2}
            disabled={isPending || (currentQuestionIndex >= questions.length && questions.length > 0)}
            onKeyDown={(e) => {
              if(e.key === 'Enter' && !e.shiftKey) {
                handleSubmit(e);
              }
            }}
          />
          <Button type="submit" size="icon" disabled={isPending || !userInput.trim()}>
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>
      </div>
    </div>
  );
}
