'use server';

/**
 * @fileOverview A flow for providing feedback on user answers during interview simulations.
 *
 * - provideAnswerFeedback - A function that takes a role, mode, question, and answer and returns feedback.
 * - ProvideAnswerFeedbackInput - The input type for the provideAnswerFeedback function.
 * - ProvideAnswerFeedbackOutput - The return type for the provideAnswerFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProvideAnswerFeedbackInputSchema = z.object({
  role: z.string().describe('The job role the user is interviewing for.'),
  mode: z.enum(['technical', 'behavioral']).describe('The interview mode.'),
  question: z.string().describe('The interview question asked by the chatbot.'),
  answer: z.string().describe('The user\'s answer to the interview question.'),
});
export type ProvideAnswerFeedbackInput = z.infer<
  typeof ProvideAnswerFeedbackInputSchema
>;

const ProvideAnswerFeedbackOutputSchema = z.object({
  feedback: z.string().describe('Feedback on the user\'s answer.'),
  score: z.number().optional().describe('Optional score for the user\'s answer.'),
  hints: z.string().optional().describe('Optional hints for improvement.'),
});
export type ProvideAnswerFeedbackOutput = z.infer<
  typeof ProvideAnswerFeedbackOutputSchema
>;

export async function provideAnswerFeedback(
  input: ProvideAnswerFeedbackInput
): Promise<ProvideAnswerFeedbackOutput> {
  return provideAnswerFeedbackFlow(input);
}

const provideAnswerFeedbackPrompt = ai.definePrompt({
  name: 'provideAnswerFeedbackPrompt',
  input: {schema: ProvideAnswerFeedbackInputSchema},
  output: {schema: ProvideAnswerFeedbackOutputSchema},
  prompt: `You are an interview coach providing feedback to a candidate.

  The candidate is interviewing for the role of {{role}} in {{mode}} mode.

  Question: {{question}}
  Answer: {{answer}}

  Provide feedback on the answer, including a score (out of 10) and hints for improvement.
  The score is optional and is based on your evaluation of the answer's clarity, correctness, completeness, and technical accuracy.
  The hints should provide specific and actionable steps for the candidate to improve their answer.
  Be encouraging and constructive in your feedback. The length of the feedback should be appropriate for a chatbot.
  Include areas of strength and areas for improvement.
`,
});

const provideAnswerFeedbackFlow = ai.defineFlow(
  {
    name: 'provideAnswerFeedbackFlow',
    inputSchema: ProvideAnswerFeedbackInputSchema,
    outputSchema: ProvideAnswerFeedbackOutputSchema,
  },
  async input => {
    const {output} = await provideAnswerFeedbackPrompt(input);
    return output!;
  }
);
