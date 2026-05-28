import { Request, Response, NextFunction } from 'express';
import GeneratedPaper from '../models/GeneratedPaper';
import { getRedisClient } from '../config/redis';
import { AppError } from '../middleware/errorHandler';
import { ApiResponse } from '../types';
import Assignment from '../models/Assignment';

export async function getPaper(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    // Check Redis cache first
    try {
      const redis = getRedisClient();
      const cacheKey = `astratest:paper:${id}`;
      const cached = await redis.get(cacheKey);

      if (cached) {
        console.log(`[Paper Controller] Cache hit for paper ${id}`);
        const response: ApiResponse = {
          success: true,
          data: JSON.parse(cached),
        };
        res.json(response);
        return;
      }
    } catch (cacheError) {
      console.warn(
        '[Paper Controller] Redis cache lookup failed:',
        cacheError instanceof Error ? cacheError.message : String(cacheError)
      );
    }

    // Fetch from MongoDB
    const paper = await GeneratedPaper.findById(id).lean();

    if (!paper) {
      throw new AppError('Paper not found', 404);
    }

    const assignment = await Assignment.findById(paper.assignmentId);
    if (!assignment || assignment.userId !== req.user?.email) {
      throw new AppError('Forbidden', 403);
    }

    // Cache for future requests
    try {
      const redis = getRedisClient();
      await redis.set(`astratest:paper:${id}`, JSON.stringify(paper), 'EX', 3600);
    } catch (cacheError) {
      console.warn(
        '[Paper Controller] Failed to cache paper:',
        cacheError instanceof Error ? cacheError.message : String(cacheError)
      );
    }

    const response: ApiResponse = {
      success: true,
      data: paper,
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
}

export async function getPaperByAssignment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { assignmentId } = req.params;

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment || assignment.userId !== req.user?.email) {
      throw new AppError('Forbidden', 403);
    }

    const paper = await GeneratedPaper.findOne({ assignmentId }).lean();

    if (!paper) {
      throw new AppError(
        'Paper not found for this assignment',
        404
      );
    }

    const response: ApiResponse = {
      success: true,
      data: paper,
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
}
