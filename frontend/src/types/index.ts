export interface Assignment {
  _id: string;
  title: string;
  subject: string;
  gradeLevel: string;
  dueDate: string;
  questionTypes: QuestionType[];
  numberOfQuestions: number;
  totalMarks: number;
  difficulty: DifficultyLevel;
  additionalInstructions: string;
  uploadedFileUrl?: string;
  status: 'draft' | 'processing' | 'completed' | 'failed';
  generatedPaperId?: string;
  jobId?: string;
  createdAt: string;
  updatedAt: string;
}

export type QuestionType = 'mcq' | 'short_answer' | 'long_answer' | 'true_false';
export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'mixed';

export interface Question {
  questionNumber: number;
  text: string;
  type: QuestionType;
  difficulty: 'easy' | 'medium' | 'hard';
  marks: number;
  options?: string[];
}

export interface PaperSection {
  title: string;
  instruction: string;
  questions: Question[];
}

export interface GeneratedPaper {
  _id: string;
  assignmentId: string;
  title: string;
  subject: string;
  duration: string;
  totalMarks: number;
  sections: PaperSection[];
  createdAt: string;
}

export interface WSMessage {
  type: 'generation_started' | 'generation_progress' | 'generation_complete' | 'generation_failed';
  assignmentId: string;
  data?: GenerationProgressData | GenerationCompleteData | GenerationFailedData;
}

export interface GenerationProgressData {
  step: string;
  percentage: number;
}

export interface GenerationCompleteData {
  paperId: string;
}

export interface GenerationFailedData {
  error: string;
}

export interface AssignmentFormData {
  title: string;
  subject: string;
  gradeLevel: string;
  dueDate?: string;
  questionTypes: string[];
  numberOfQuestions: number;
  totalMarks: number;
  difficulty: string;
  topics?: string[];
  additionalInstructions: string;
  file?: File | null;
}

export interface FormErrors {
  [key: string]: string;
}
