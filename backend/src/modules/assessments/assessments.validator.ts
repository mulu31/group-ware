import { z } from 'zod';

export const assignmentIdParamSchema = z.object({
  id: z.string().uuid('Valid assignment ID is required.'),
});

export const policyIdParamSchema = z.object({
  id: z.string().uuid('Valid policy ID is required.'),
});

export const assessmentIdParamSchema = z.object({
  id: z.string().uuid('Valid assessment ID is required.'),
});

export const createPolicySchema = z.object({
  name: z.string().trim().min(2, 'Policy name is required.').max(120),
  weights: z.record(z.string(), z.coerce.number().min(0).max(1000)),
  activate: z.boolean().default(true),
});

export const updatePolicySchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']).optional(),
    weights: z.record(z.string(), z.coerce.number().min(0).max(1000)).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided.',
  });

export const calculateAssessmentSchema = z.object({
  policyId: z.string().uuid().optional(),
});

export const reassessSchema = z.object({
  reason: z.string().trim().min(5, 'Reassessment reason is required.').max(1000),
  policyId: z.string().uuid().optional(),
});
