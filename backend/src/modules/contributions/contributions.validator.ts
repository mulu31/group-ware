import { z } from 'zod';

export const contributionIdParamSchema = z.object({
  id: z.string().uuid('Valid contribution ID is required.'),
});

export const assignmentIdParamSchema = z.object({
  id: z.string().uuid('Valid assignment ID is required.'),
});

export const userIdParamSchema = z.object({
  id: z.string().uuid('Valid user ID is required.'),
});

export const validateContributionSchema = z.object({
  decision: z.enum(['APPROVED', 'REJECTED', 'NEEDS_REVIEW']).default('APPROVED'),
  reason: z.string().trim().min(3, 'Validation reason is required.').max(1000),
  adjustedUnits: z.coerce.number().positive().max(1000).optional(),
});

export const rejectContributionSchema = z.object({
  reason: z.string().trim().min(3, 'Rejection reason is required.').max(1000),
});
