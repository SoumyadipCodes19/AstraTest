import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types';

export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('[Error Handler]', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  if (err instanceof AppError) {
    const response: ApiResponse = {
      success: false,
      error: err.message,
    };
    res.status(err.statusCode).json(response);
    return;
  }

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    const response: ApiResponse = {
      success: false,
      error: 'Validation error',
      message: err.message,
    };
    res.status(400).json(response);
    return;
  }

  // Handle Mongoose cast errors (invalid ObjectId)
  if (err.name === 'CastError') {
    const response: ApiResponse = {
      success: false,
      error: 'Invalid ID format',
    };
    res.status(400).json(response);
    return;
  }

  // Handle multer errors
  if (err.name === 'MulterError') {
    const response: ApiResponse = {
      success: false,
      error: `File upload error: ${err.message}`,
    };
    res.status(400).json(response);
    return;
  }

  // Default server error
  const response: ApiResponse = {
    success: false,
    error:
      process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : err.message,
  };
  res.status(500).json(response);
}
