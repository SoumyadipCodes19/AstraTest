import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import Assignment from '../models/Assignment';
import { addGenerationJob } from '../queues/generationQueue';
import { AppError } from '../middleware/errorHandler';
import { ApiResponse } from '../types';
import fs from 'fs';
import path from 'path';

// Zod schema for assignment creation
export const createAssignmentSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  subject: z.string().min(1, 'Subject is required').max(100),
  gradeLevel: z.string().min(1, 'Grade level is required').max(50),
  dueDate: z.string().datetime().optional().or(z.string().optional()),
  questionTypes: z
    .array(
      z.enum([
        'multiple-choice',
        'short-answer',
        'long-answer',
        'true-false',
        'fill-in-the-blank',
        'matching',
      ])
    )
    .min(1, 'At least one question type is required'),
  numberOfQuestions: z.number().int().min(1).max(100),
  totalMarks: z.number().int().min(1).max(500),
  difficulty: z.enum(['easy', 'medium', 'hard', 'mixed']),
  topics: z.array(z.string()).optional(),
  additionalInstructions: z.string().max(2000).optional(),
});

export async function createAssignment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Parse body — multer may deliver fields as strings
    const body = { ...req.body };

    // Parse JSON strings if needed (when sent via multipart form)
    if (typeof body.questionTypes === 'string') {
      try {
        body.questionTypes = JSON.parse(body.questionTypes);
      } catch (e) {
        // let zod handle the error
      }
    }
    
    if (typeof body.topics === 'string') {
      try {
        body.topics = JSON.parse(body.topics);
      } catch (e) {
        // let zod handle the error
      }
    }
    if (typeof body.numberOfQuestions === 'string') {
      body.numberOfQuestions = parseInt(body.numberOfQuestions, 10);
    }
    if (typeof body.totalMarks === 'string') {
      body.totalMarks = parseInt(body.totalMarks, 10);
    }

    // Validate
    const validationResult = createAssignmentSchema.safeParse(body);
    if (!validationResult.success) {
      const errors = validationResult.error.errors
        .map((e) => `${e.path.join('.')}: ${e.message}`)
        .join(', ');
      throw new AppError(`Validation failed: ${errors}`, 400);
    }

    const validatedData = validationResult.data;

    // Handle file upload
    let uploadedFileUrl: string | undefined;
    let uploadedFileText: string | undefined;

    if (req.file) {
      uploadedFileUrl = `/uploads/${req.file.filename}`;

      // Extract text from PDF if applicable
      if (
        req.file.mimetype === 'application/pdf' ||
        req.file.originalname.toLowerCase().endsWith('.pdf')
      ) {
        try {
          const pdfParse = (await import('pdf-parse')).default;
          const dataBuffer = fs.readFileSync(req.file.path);
          const pdfData = await pdfParse(dataBuffer);
          uploadedFileText = pdfData.text;
          console.log(
            `[Upload] Extracted ${uploadedFileText.length} chars from PDF`
          );
        } catch (pdfError) {
          console.warn(
            '[Upload] Failed to parse PDF:',
            pdfError instanceof Error ? pdfError.message : String(pdfError)
          );
        }
      } else if (
        req.file.mimetype.startsWith('text/') ||
        req.file.originalname.toLowerCase().endsWith('.txt')
      ) {
        try {
          uploadedFileText = fs.readFileSync(req.file.path, 'utf-8');
        } catch (readError) {
          console.warn(
            '[Upload] Failed to read text file:',
            readError instanceof Error ? readError.message : String(readError)
          );
        }
      }
    }

    // Create assignment in MongoDB
    const userEmail = req.user?.email;
    if (!userEmail) {
      throw new AppError('Unauthorized: No user email in token', 401);
    }

    const assignment = new Assignment({
      ...validatedData,
      userId: userEmail,
      dueDate: validatedData.dueDate
        ? new Date(validatedData.dueDate)
        : undefined,
      uploadedFileUrl,
      uploadedFileText,
      status: 'draft',
    });

    await assignment.save();

    // Add job to BullMQ queue
    const jobId = await addGenerationJob(assignment._id.toString());
    assignment.jobId = jobId;
    assignment.status = 'processing';
    await assignment.save();

    const response: ApiResponse = {
      success: true,
      data: assignment.toJSON(),
      message: 'Assignment created and paper generation started',
    };

    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
}

export async function getAssignments(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userEmail = req.user?.email;
    if (!userEmail) {
      throw new AppError('Unauthorized', 401);
    }

    const assignments = await Assignment.find({ userId: userEmail })
      .sort({ createdAt: -1 })
      .lean();

    const response: ApiResponse = {
      success: true,
      data: assignments,
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
}

export async function getAssignment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const userEmail = req.user?.email;

    const assignment = await Assignment.findById(id).lean();

    if (!assignment) {
      throw new AppError('Assignment not found', 404);
    }

    if (assignment.userId !== userEmail) {
      throw new AppError('Forbidden', 403);
    }

    const response: ApiResponse = {
      success: true,
      data: assignment,
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
}

export async function regenerateAssignment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const userEmail = req.user?.email;
    
    const assignment = await Assignment.findById(id);

    if (!assignment) {
      throw new AppError('Assignment not found', 404);
    }

    if (assignment.userId !== userEmail) {
      throw new AppError('Forbidden', 403);
    }

    // Reset status and add new job
    assignment.status = 'processing';
    assignment.generatedPaperId = undefined;

    const jobId = await addGenerationJob(assignment._id.toString());
    assignment.jobId = jobId;
    await assignment.save();

    const response: ApiResponse = {
      success: true,
      data: assignment.toJSON(),
      message: 'Paper regeneration started',
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
}

export async function deleteAssignment(req: Request, res: Response, next: NextFunction): Promise<void> { 
  try { 
    const { id } = req.params; 
    const userEmail = req.user?.email; 
    const assignment = await Assignment.findById(id); 
    if (!assignment) { throw new AppError('Assignment not found', 404); } 
    if (assignment.userId !== userEmail) { throw new AppError('Forbidden', 403); } 
    
    await Assignment.findByIdAndDelete(id); 
    
    // Also cleanup generated paper if it exists
    const GeneratedPaper = require('../models/GeneratedPaper').default;
    await GeneratedPaper.findOneAndDelete({ assignmentId: id });

    const response: ApiResponse = { success: true, data: null, message: 'Assignment deleted successfully' }; 
    res.json(response); 
  } catch (error) { 
    next(error); 
  } 
}
