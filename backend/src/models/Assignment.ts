import mongoose, { Schema, Model } from 'mongoose';
import { IAssignment, QuestionType, DifficultyLevel, AssignmentStatus } from '../types';

const QUESTION_TYPES: QuestionType[] = [
  'multiple-choice',
  'short-answer',
  'long-answer',
  'true-false',
  'fill-in-the-blank',
  'matching',
];

const DIFFICULTY_LEVELS: DifficultyLevel[] = ['easy', 'medium', 'hard', 'mixed'];

const ASSIGNMENT_STATUSES: AssignmentStatus[] = [
  'draft',
  'processing',
  'completed',
  'failed',
];

const assignmentSchema = new Schema<IAssignment>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    gradeLevel: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    dueDate: {
      type: Date,
      default: undefined,
    },
    questionTypes: {
      type: [String],
      required: true,
      validate: {
        validator: (arr: string[]) =>
          arr.length > 0 && arr.every((t) => QUESTION_TYPES.includes(t as QuestionType)),
        message: 'questionTypes must contain at least one valid question type',
      },
    },
    numberOfQuestions: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },
    totalMarks: {
      type: Number,
      required: true,
      min: 1,
      max: 500,
    },
    difficulty: {
      type: String,
      required: true,
      enum: DIFFICULTY_LEVELS,
    },
    topics: {
      type: [String],
      default: [],
    },
    additionalInstructions: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: undefined,
    },
    uploadedFileUrl: {
      type: String,
      default: undefined,
    },
    uploadedFileText: {
      type: String,
      default: undefined,
    },
    status: {
      type: String,
      enum: ASSIGNMENT_STATUSES,
      default: 'draft',
    },
    generatedPaperId: {
      type: Schema.Types.ObjectId,
      ref: 'GeneratedPaper',
      default: undefined,
    },
    jobId: {
      type: String,
      default: undefined,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

assignmentSchema.index({ status: 1 });
assignmentSchema.index({ createdAt: -1 });
assignmentSchema.index({ subject: 1 });

const Assignment: Model<IAssignment> = mongoose.model<IAssignment>(
  'Assignment',
  assignmentSchema
);

export default Assignment;
