'use server';

/**
 * @fileOverview Generates a summary report of the interview, highlighting strengths and areas for improvement.
 *
 * - generateSummaryReport - A function that generates the summary report.
 * - GenerateSummaryReportInput - The input type for the generateSummaryReport function.
 * - GenerateSummaryReportOutput - The return type for the generateSummaryReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSummaryReportInputSchema = z.object({
  interviewTranscript: z
    .string()
    .describe('The complete transcript of the interview.'),
  jobRole: z.string().describe('The job role the candidate is interviewing for.'),
  interviewMode: z
    .enum(['Technical', 'Behavioral'])
    .describe('The mode of the interview (Technical or Behavioral).'),
});
export type GenerateSummaryReportInput = z.infer<
  typeof GenerateSummaryReportInputSchema
>;

const GenerateSummaryReportOutputSchema = z.object({
  summaryReport: z.string().describe('The summary report of the interview.'),
});
export type GenerateSummaryReportOutput = z.infer<
  typeof GenerateSummaryReportOutputSchema
>;

export async function generateSummaryReport(
  input: GenerateSummaryReportInput
): Promise<GenerateSummaryReportOutput> {
  return generateSummaryReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSummaryReportPrompt',
  input: {schema: GenerateSummaryReportInputSchema},
  output: {schema: GenerateSummaryReportOutputSchema},
  prompt: `You are an expert career coach. You will generate a summary report of the interview, highlighting the candidate's strengths and areas for improvement, based on the interview transcript, job role, and interview mode.

Interview Transcript: {{{interviewTranscript}}}
Job Role: {{{jobRole}}}
Interview Mode: {{{interviewMode}}}

Summary Report:`,
});

const generateSummaryReportFlow = ai.defineFlow(
  {
    name: 'generateSummaryReportFlow',
    inputSchema: GenerateSummaryReportInputSchema,
    outputSchema: GenerateSummaryReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
