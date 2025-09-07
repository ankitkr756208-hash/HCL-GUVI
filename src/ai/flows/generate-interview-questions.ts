'use server';

/**
 * @fileOverview A flow for generating interview questions based on the selected job role and interview mode.
 *
 * - generateInterviewQuestions - A function that generates interview questions.
 * - GenerateInterviewQuestionsInput - The input type for the generateInterviewQuestions function.
 * - GenerateInterviewQuestionsOutput - The return type for the generateInterviewQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInterviewQuestionsInputSchema = z.object({
  jobRole: z.string().describe('The job role for which interview questions should be generated.'),
  interviewMode: z.enum(['Technical', 'Behavioral']).describe('The interview mode (Technical or Behavioral).'),
  domain: z.string().optional().describe('Optional domain or specialization within the job role.'),
});
export type GenerateInterviewQuestionsInput = z.infer<typeof GenerateInterviewQuestionsInputSchema>;

const GenerateInterviewQuestionsOutputSchema = z.object({
  questions: z.array(z.string()).describe('An array of generated interview questions.'),
});
export type GenerateInterviewQuestionsOutput = z.infer<typeof GenerateInterviewQuestionsOutputSchema>;

export async function generateInterviewQuestions(
  input: GenerateInterviewQuestionsInput
): Promise<GenerateInterviewQuestionsOutput> {
  return generateInterviewQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateInterviewQuestionsPrompt',
  input: {schema: GenerateInterviewQuestionsInputSchema},
  output: {schema: GenerateInterviewQuestionsOutputSchema},
  prompt: `You are an expert career coach, skilled at generating interview questions.

  Generate a list of 3-5 interview questions for the following job role and interview mode.
  The questions should be relevant to the role and mode, and designed to assess the candidate's skills and experience.

  Job Role: {{{jobRole}}}
  Interview Mode: {{{interviewMode}}}
  {{#if domain}}Domain: {{{domain}}}{{/if}}

  Format the questions as a numbered list.
  `,
});

const generateInterviewQuestionsFlow = ai.defineFlow(
  {
    name: 'generateInterviewQuestionsFlow',
    inputSchema: GenerateInterviewQuestionsInputSchema,
    outputSchema: GenerateInterviewQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    // Extract questions from the output string into an array
    const questions = output?.questions;
    return {questions: questions!};
  }
);
