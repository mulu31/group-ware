import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required.').toLowerCase(),
  password: z.string().min(1, 'Password is required.'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters.')
    .max(128, 'New password must be at most 128 characters.'),
});

export const setSecurityQuestionSchema = z.object({
  securityQuestion: z
    .string()
    .trim()
    .min(5, 'Security question must be at least 5 characters.')
    .max(200),
  securityAnswer: z
    .string()
    .trim()
    .min(2, 'Security answer must be at least 2 characters.')
    .max(120),
  currentPassword: z.string().min(1, 'Current password is required.'),
});

export const forgotQuestionSchema = z.object({
  email: z.string().trim().email('Valid email is required.').toLowerCase(),
});

export const forgotResetSchema = z.object({
  email: z.string().trim().email('Valid email is required.').toLowerCase(),
  hintId: z.string().uuid().optional(),
  securityAnswer: z.string().trim().min(1, 'Security answer is required.'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters.')
    .max(128, 'New password must be at most 128 characters.'),
});

export const hintIdParamSchema = z.object({
  id: z.string().uuid('Valid hint ID is required.'),
});

export const createHintSchema = z.object({
  question: z.string().trim().min(5, 'Question must be at least 5 characters.').max(200),
  answer: z.string().trim().min(2, 'Answer must be at least 2 characters.').max(120),
  currentPassword: z.string().min(1, 'Current password confirmation is required.'),
});

export const updateHintSchema = z.object({
  question: z.string().trim().min(5, 'Question must be at least 5 characters.').max(200),
  answer: z.string().trim().min(2, 'Answer must be at least 2 characters.').max(120).optional(),
  currentPassword: z.string().min(1, 'Current password confirmation is required.'),
});

export const deleteHintSchema = z.object({
  currentPassword: z.string().min(1, 'Current password confirmation is required.'),
});
