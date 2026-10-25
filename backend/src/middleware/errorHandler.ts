import type { NextFunction, Request, Response } from 'express';
import { AppError, ValidationError } from '../utils/errors.js';
import { sendError } from '../utils/response.js';

export function notFoundHandler(req: Request, res: Response): Response {
  return sendError(res, {
    statusCode: 404,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
    code: 'NOT_FOUND',
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  if (err instanceof ValidationError) {
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
    });
  }

  if (err instanceof AppError) {
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      code: err.code,
    });
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error('Unhandled error:', err);
  }

  return sendError(res, {
    statusCode: 500,
    message: 'An unexpected server error occurred.',
    code: 'INTERNAL_ERROR',
  });
}
