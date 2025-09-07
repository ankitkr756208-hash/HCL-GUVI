import type { INTERVIEW_MODES } from "@/lib/constants";

export type InterviewMode = (typeof INTERVIEW_MODES)[number];

export interface Message {
  id: string;
  role: "user" | "bot";
  content: string;
  evaluation?: {
    score: number;
    feedback: string;
  };
}

export interface InterviewData {
  jobRole: string;
  interviewMode: InterviewMode;
  questions: string[];
  conversation: Message[];
}
