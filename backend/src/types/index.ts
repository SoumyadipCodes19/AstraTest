import { Document, Types } from 'mongoose';

// ─── Assignment Types ──────────────────────────────────────────────────────────

export type QuestionType =
  | 'multiple-choice'
  | 'short-answer'
  | 'long-answer'
  | 'true-false'
  | 'fill-in-the-blank'
  | 'matching';

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'mixed';

export type AssignmentStatus = 'draft' | 'processing' | 'completed' | 'failed';

export interface AssignmentInput {
  title: string;
  subject: string;
  gradeLevel: string;
  dueDate?: string;
  questionTypes: QuestionType[];
  numberOfQuestions: number;
  totalMarks: number;
  difficulty: DifficultyLevel;
  topics?: string[];
  additionalInstructions?: string;
  uploadedFileUrl?: string;
  uploadedFileText?: string;
}

export interface IAssignment extends Document {
  _id: Types.ObjectId;
  userId: string;
  title: string;
  subject: string;
  gradeLevel: string;
  dueDate?: Date;
  questionTypes: QuestionType[];
  numberOfQuestions: number;
  totalMarks: number;
  difficulty: DifficultyLevel;
  topics?: string[];
  additionalInstructions?: string;
  uploadedFileUrl?: string;
  uploadedFileText?: string;
  status: AssignmentStatus;
  generatedPaperId?: Types.ObjectId;
  jobId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Generated Paper Types ──────────────────────────────────────────────────────

export interface QuestionOption {
  label: string;
  text: string;
  isCorrect?: boolean;
}

export interface Question {
  questionNumber: number;
  text: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  marks: number;
  options?: QuestionOption[];
  answer?: string;
  rubric?: string;
}

export interface PaperSection {
  title: string;
  instruction: string;
  questions: Question[];
}

export interface GeneratedPaperData {
  title: string;
  subject: string;
  duration: string;
  totalMarks: number;
  sections: PaperSection[];
}

export interface IGeneratedPaper extends Document {
  _id: Types.ObjectId;
  assignmentId: Types.ObjectId;
  title: string;
  subject: string;
  duration: string;
  totalMarks: number;
  sections: PaperSection[];
  createdAt: Date;
}

// ─── WebSocket Message Types ────────────────────────────────────────────────────

export interface WsSubscribeMessage {
  type: 'subscribe';
  assignmentId: string;
}

export interface WsGenerationStarted {
  type: 'generation_started';
  assignmentId: string;
  timestamp: string;
}

export interface WsGenerationProgress {
  type: 'generation_progress';
  assignmentId: string;
  step: string;
  timestamp: string;
}

export interface WsGenerationComplete {
  type: 'generation_complete';
  assignmentId: string;
  paperId: string;
  timestamp: string;
}

export interface WsGenerationFailed {
  type: 'generation_failed';
  assignmentId: string;
  error: string;
  timestamp: string;
}

export type WsOutgoingMessage =
  | WsGenerationStarted
  | WsGenerationProgress
  | WsGenerationComplete
  | WsGenerationFailed;

export type WsIncomingMessage = WsSubscribeMessage;

// ─── Job Data Types ─────────────────────────────────────────────────────────────

export interface PaperGenerationJobData {
  assignmentId: string;
}

// ─── API Response Types ─────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
