import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { ApiResponse } from '../types';

export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));

        const response: ApiResponse = {
          success: false,
          error: 'Validation failed',
          message: errors.map((e) => `${e.field}: ${e.message}`).join(', '),
        };

        res.status(400).json(response);
        return;
      }
      next(error);
    }
  };
}
