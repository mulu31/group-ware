import { z } from 'zod';

export const userIdParamSchema = z.object({
  id: z.string().uuid('Valid user ID is required.'),
});

export const listUsersQuerySchema = z.object({
  role: z.enum(['SYSTEM_ADMIN', 'INSTRUCTOR', 'STUDENT']).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED']).optional(),
  search: z.string().trim().optional(),
  sortBy: z.enum(['fullName', 'email', 'role', 'status', 'createdAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const createUserSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.').max(120),
  email: z.string().trim().email('Valid email is required.').toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
  role: z.enum(['INSTRUCTOR', 'STUDENT']),
});

export const batchCreateUsersSchema = z.object({
  users: z
    .array(
      z.object({
        fullName: z.string().trim().min(2, 'Full name is required.').max(120),
        email: z.string().trim().email('Valid email is required.').toLowerCase(),
        role: z.enum(['INSTRUCTOR', 'STUDENT']).default('STUDENT'),
      })
    )
    .min(1, 'At least one user row is required.')
    .max(200, 'Maximum 200 users per batch import.'),
});

export const updateUserSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120).optional(),
    role: z.enum(['INSTRUCTOR', 'STUDENT']).optional(),
    status: z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED']).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update.',
  });
