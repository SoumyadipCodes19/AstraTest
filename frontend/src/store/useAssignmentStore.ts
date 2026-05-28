import { create } from 'zustand';
import {
  Assignment,
  AssignmentFormData,
  DifficultyLevel,
  FormErrors,
  GeneratedPaper,
  QuestionType,
} from '@/types';
import {
  createAssignment,
  getAssignments,
  getAssignment,
  getPaper,
  getPaperByAssignment,
  regenerateAssignment,
} from '@/lib/api';

const DEFAULT_FORM: AssignmentFormData = {
  title: '',
  subject: '',
  gradeLevel: '',
  dueDate: '',
  questionTypes: [],
  numberOfQuestions: 10,
  totalMarks: 50,
  difficulty: 'medium',
  additionalInstructions: '',
  file: null,
};

interface AssignmentState {
  /* Form */
  formData: AssignmentFormData;
  errors: FormErrors;
  isSubmitting: boolean;

  /* Data */
  assignments: Assignment[];
  currentAssignment: Assignment | null;
  currentPaper: GeneratedPaper | null;
  isLoading: boolean;

  /* Actions */
  setField: <K extends keyof AssignmentFormData>(
    field: K,
    value: AssignmentFormData[K]
  ) => void;
  setErrors: (errors: FormErrors) => void;
  validateForm: () => boolean;
  resetForm: () => void;
  submitAssignment: () => Promise<Assignment | null>;
  fetchAssignments: () => Promise<void>;
  fetchAssignment: (id: string) => Promise<void>;
  fetchPaper: (id: string) => Promise<void>;
  fetchPaperByAssignment: (assignmentId: string) => Promise<void>;
  regenerate: (assignmentId: string) => Promise<Assignment | null>;
}

export const useAssignmentStore = create<AssignmentState>((set, get) => ({
  formData: { ...DEFAULT_FORM },
  errors: {},
  isSubmitting: false,
  assignments: [],
  currentAssignment: null,
  currentPaper: null,
  isLoading: false,

  setField: (field, value) => {
    set((state) => ({
      formData: { ...state.formData, [field]: value },
      errors: { ...state.errors, [field]: '' },
    }));
  },

  setErrors: (errors) => set({ errors }),

  validateForm: () => {
    const { formData } = get();
    const errors: FormErrors = {};

    if (!formData.title || formData.title.trim().length < 3) {
      errors.title = 'Title must be at least 3 characters';
    }
    if (!formData.subject || formData.subject.trim().length === 0) {
      errors.subject = 'Subject is required';
    }
    if (!formData.gradeLevel || formData.gradeLevel.trim().length === 0) {
      errors.gradeLevel = 'Grade level is required';
    }
    if (!formData.dueDate) {
      errors.dueDate = 'Due date is required';
    } else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const due = new Date(formData.dueDate);
      if (due < today) {
        errors.dueDate = 'Due date must be today or in the future';
      }
    }
    if (!formData.questionTypes || formData.questionTypes.length === 0) {
      errors.questionTypes = 'Select at least one question type';
    }
    if (
      !formData.numberOfQuestions ||
      formData.numberOfQuestions < 1 ||
      formData.numberOfQuestions > 50
    ) {
      errors.numberOfQuestions =
        'Number of questions must be between 1 and 50';
    }
    if (!formData.totalMarks || formData.totalMarks < 1) {
      errors.totalMarks = 'Total marks must be a positive number';
    }
    if (!formData.difficulty) {
      errors.difficulty = 'Difficulty is required';
    }

    set({ errors });
    return Object.keys(errors).length === 0;
  },

  resetForm: () => set({ formData: { ...DEFAULT_FORM }, errors: {} }),

  submitAssignment: async () => {
    const { formData, validateForm } = get();
    if (!validateForm()) return null;

    set({ isSubmitting: true });
    try {
      const assignment = await createAssignment(formData, formData.file);
      set({ isSubmitting: false });
      return assignment;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to create assignment';
      set({
        isSubmitting: false,
        errors: { submit: message },
      });
      return null;
    }
  },

  fetchAssignments: async () => {
    set({ isLoading: true });
    try {
      const assignments = await getAssignments();
      set({ assignments, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchAssignment: async (id: string) => {
    set({ isLoading: true });
    try {
      const assignment = await getAssignment(id);
      set({ currentAssignment: assignment, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchPaper: async (id: string) => {
    set({ isLoading: true });
    try {
      const paper = await getPaper(id);
      set({ currentPaper: paper, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchPaperByAssignment: async (assignmentId: string) => {
    set({ isLoading: true });
    try {
      const paper = await getPaperByAssignment(assignmentId);
      set({ currentPaper: paper, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  regenerate: async (assignmentId: string) => {
    set({ isSubmitting: true });
    try {
      const assignment = await regenerateAssignment(assignmentId);
      set({ isSubmitting: false, currentAssignment: assignment });
      return assignment;
    } catch {
      set({ isSubmitting: false });
      return null;
    }
  },
}));
