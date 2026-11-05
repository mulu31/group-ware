import { z } from 'zod';

export const projectIdParamSchema = z.object({
  id: z.string().uuid('Valid project ID is required.'),
});

const initialElementSchema = z.object({
  elementType: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(160),
  content: z.record(z.unknown()).default({}),
});

export const createProjectSchema = z.object({
  groupId: z.string().uuid('Valid group ID is required.'),
  title: z.string().trim().min(2, 'Project title is required.').max(160),
  description: z.string().trim().max(2000).optional(),
  elements: z.array(initialElementSchema).optional(),
});

export const updateProjectSchema = z
  .object({
    title: z.string().trim().min(2).max(160).optional(),
    description: z.string().trim().max(2000).nullable().optional(),
    status: z.enum(['ACTIVE', 'COMPLETED', 'ARCHIVED']).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update.',
  });
