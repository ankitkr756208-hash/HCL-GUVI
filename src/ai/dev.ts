import { config } from 'dotenv';
config();

import '@/ai/flows/generate-interview-questions.ts';
import '@/ai/flows/generate-summary-report.ts';
import '@/ai/flows/evaluate-user-responses.ts';
import '@/ai/flows/provide-answer-feedback.ts';