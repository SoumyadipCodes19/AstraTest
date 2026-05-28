import mongoose, { Schema, Model } from 'mongoose';
import { IGeneratedPaper } from '../types';

const questionOptionSchema = new Schema(
  {
    label: { type: String, required: true },
    text: { type: String, required: true },
    isCorrect: { type: Boolean, default: false },
  },
  { _id: false }
);

const questionSchema = new Schema(
  {
    questionNumber: { type: Number, required: true },
    text: { type: String, required: true },
    type: {
      type: String,
      required: true,
      enum: [
        'multiple-choice',
        'short-answer',
        'long-answer',
        'true-false',
        'fill-in-the-blank',
        'matching',
      ],
    },
    difficulty: {
      type: String,
      required: true,
      enum: ['easy', 'medium', 'hard', 'mixed'],
    },
    marks: { type: Number, required: true, min: 1 },
    options: { type: [questionOptionSchema], default: undefined },
    answer: { type: String, default: undefined },
    rubric: { type: String, default: undefined },
  },
  { _id: false }
);

const sectionSchema = new Schema(
  {
    title: { type: String, required: true },
    instruction: { type: String, required: true },
    questions: { type: [questionSchema], required: true },
  },
  { _id: false }
);

const generatedPaperSchema = new Schema<IGeneratedPaper>(
  {
    assignmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Assignment',
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    subject: { type: String, required: true },
    duration: { type: String, required: true },
    totalMarks: { type: Number, required: true },
    sections: { type: [sectionSchema], required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);


const GeneratedPaper: Model<IGeneratedPaper> = mongoose.model<IGeneratedPaper>(
  'GeneratedPaper',
  generatedPaperSchema
);

export default GeneratedPaper;
