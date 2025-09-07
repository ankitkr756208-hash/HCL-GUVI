'use server';

/**
 * @fileOverview A flow for evaluating user responses to interview questions.
 *
 * - evaluateUserResponse - A function that evaluates the user's response and provides a score.
 * - EvaluateUserResponseInput - The input type for the evaluateUserResponse function.
 * - EvaluateUserResponseOutput - The return type for the evaluateUserResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EvaluateUserResponseInputSchema = z.object({
  question: z.string().describe('The interview question asked by the chatbot.'),
  answer: z.string().describe('The user\'s answer to the interview question.'),
  role: z.string().describe('The target job role (e.g., Software Engineer, Product Manager).'),
  mode: z.enum(['Technical', 'Behavioral']).describe('The interview mode (Technical or Behavioral).'),
});
export type EvaluateUserResponseInput = z.infer<typeof EvaluateUserResponseInputSchema>;

const EvaluateUserResponseOutputSchema = z.object({
  score: z.number().describe('A score (0-10) representing the quality of the answer.'),
  feedback: z.string().describe('Feedback on the answer, including areas of strength and improvement.'),
});
export type EvaluateUserResponseOutput = z.infer<typeof EvaluateUserResponseOutputSchema>;

export async function evaluateUserResponse(input: EvaluateUserResponseInput): Promise<EvaluateUserResponseOutput> {
  return evaluateUserResponseFlow(input);
}

const evaluateUserResponsePrompt = ai.definePrompt({
  name: 'evaluateUserResponsePrompt',
  input: {schema: EvaluateUserResponseInputSchema},
  output: {schema: EvaluateUserResponseOutputSchema},
  prompt: `You are an expert interview evaluator. You will evaluate the user's response to an interview question and provide a score and feedback.

  Question: {{{question}}}
  Answer: {{{answer}}}
  Role: {{{role}}}
  Mode: {{{mode}}}

  Provide a score (0-10) and feedback on the answer. The feedback should include areas of strength and areas for improvement.
  The score should be based on the following criteria:
  - Clarity
  - Correctness
  - Completeness
  - Technical accuracy (for technical interviews)
  - Use of real-world examples (for behavioral interviews)

  Return the score and feedback in the following format:
  {
    "score": <score>,
    "feedback": <feedback>
  }
  `,
});

const evaluateUserResponseFlow = ai.defineFlow(
  {
    name: 'evaluateUserResponseFlow',
    inputSchema: EvaluateUserResponseInputSchema,
    outputSchema: EvaluateUserResponseOutputSchema,
  },
  async input => {
    const {output} = await evaluateUserResponsePrompt(input);
    return output!;
  }
);
