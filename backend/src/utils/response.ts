import type { Response } from 'express';
import type { FieldError } from './errors.js';

interface SuccessOptions<T> {
  statusCode?: number;
  message?: string;
  data?: T | null;
}

interface ErrorOptions {
  statusCode?: number;
  message?: string;
  code?: string;
  errors?: FieldError[] | null;
}

export function sendSuccess<T>(
  res: Response,
  { statusCode = 200, message = 'Success.', data = null }: SuccessOptions<T> = {}
): Response {
  const payload: { success: true; message: string; data?: T } = {
    success: true,
    message,
  };
  if (data !== null) {
    payload.data = data;
  }
  return res.status(statusCode).json(payload);
}

export function sendError(
  res: Response,
  {
    statusCode = 500,
    message = 'Unexpected server error.',
    code = 'INTERNAL_ERROR',
    errors = null,
  }: ErrorOptions = {}
): Response {
  const payload: {
    success: false;
    message: string;
    errors?: FieldError[];
    error?: { code: string };
  } = {
    success: false,
    message,
  };
  if (errors) {
    payload.errors = errors;
  } else {
    payload.error = { code };
  }
  return res.status(statusCode).json(payload);
}
