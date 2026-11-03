import { z } from 'zod';

export const groupIdParamSchema = z.object({
  id: z.string().uuid('Valid group ID is required.'),
});

export const groupMemberParamsSchema = z.object({
  id: z.string().uuid('Valid group ID is required.'),
  userId: z.string().uuid('Valid user ID is required.'),
});

export const createGroupSchema = z.object({
  name: z.string().trim().min(2, 'Group name is required.').max(120),
  description: z.string().trim().max(1000).optional(),
});

export const updateGroupSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    description: z.string().trim().max(1000).nullable().optional(),
    status: z.enum(['ACTIVE', 'ARCHIVED']).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update.',
  });

export const addGroupMemberSchema = z.object({
  userId: z.string().uuid('Valid student user ID is required.'),
  memberRole: z.enum(['MEMBER', 'LEADER']).default('MEMBER'),
});
