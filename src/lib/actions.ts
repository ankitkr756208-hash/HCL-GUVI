'use server';

import { generateInterviewQuestions } from '@/ai/flows/generate-interview-questions';
import { evaluateUserResponse } from '@/ai/flows/evaluate-user-responses';
import { generateSummaryReport } from '@/ai/flows/generate-summary-report';
import type { InterviewMode } from './types';

export async function getInterviewQuestions(jobRole: string, interviewMode: InterviewMode, domain?: string) {
  return await generateInterviewQuestions({ jobRole, interviewMode, domain });
}

export async function getResponseEvaluation(question: string, answer: string, role: string, mode: InterviewMode) {
  return await evaluateUserResponse({ question, answer, role, mode });
}

export async function getSummaryReport(interviewTranscript: string, jobRole: string, interviewMode: InterviewMode) {
  return await generateSummaryReport({ interviewTranscript, jobRole, interviewMode });
}
