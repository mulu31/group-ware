import { z } from 'zod';

export const assignmentIdParamSchema = z.object({
  id: z.string().uuid('Valid assignment ID is required.'),
});

export const createAssignmentSchema = z.object({
  projectId: z.string().uuid('Valid project ID is required.'),
  title: z.string().trim().min(2, 'Assignment title is required.').max(160),
  description: z.string().trim().max(2000).optional(),
  maximumMarks: z.coerce.number().positive('Maximum marks must be positive.').max(10000),
  dueDate: z.string().datetime().optional(),
});

export const updateAssignmentSchema = z
  .object({
    title: z.string().trim().min(2).max(160).optional(),
    description: z.string().trim().max(2000).nullable().optional(),
    maximumMarks: z.coerce.number().positive().max(10000).optional(),
    dueDate: z.string().datetime().nullable().optional(),
    status: z.enum(['DRAFT', 'ACTIVE', 'CLOSED', 'GRADED']).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update.',
  });
