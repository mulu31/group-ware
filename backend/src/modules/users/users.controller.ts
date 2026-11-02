import type { Request, Response } from 'express';
import type { AccountStatus, UserRole } from '@prisma/client';
import { sendSuccess } from '../../utils/response.js';
import {
  batchCreateUsers,
  createUser,
  deleteUser,
  getUserById,
  listUsers,
  resetUserPassword,
  updateUser,
} from './users.service.js';

export async function list(req: Request, res: Response): Promise<Response> {
  const query = res.locals.validatedQuery as {
    role?: UserRole;
    status?: AccountStatus;
    search?: string;
    sortBy?: 'fullName' | 'email' | 'role' | 'status' | 'createdAt';
    sortOrder?: 'asc' | 'desc';
    page: number;
    limit: number;
  };

  // Instructors may only list students (for group assignment)
  const effectiveRole = req.user!.role === 'INSTRUCTOR' ? 'STUDENT' : query.role;

  const result = await listUsers({
    ...query,
    role: effectiveRole,
  });

  return sendSuccess(res, {
    message: 'Users retrieved.',
    data: result,
  });
}

export async function getById(req: Request, res: Response): Promise<Response> {
  const user = await getUserById(String(req.params.id));
  return sendSuccess(res, {
    message: 'User retrieved.',
    data: { user },
  });
}

export async function create(req: Request, res: Response): Promise<Response> {
  const user = await createUser(req.body, req.user!.id);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'User created successfully.',
    data: { user },
  });
}

export async function update(req: Request, res: Response): Promise<Response> {
  const user = await updateUser(String(req.params.id), req.body, req.user!.id);
  return sendSuccess(res, {
    message: 'User updated successfully.',
    data: { user },
  });
}

export async function remove(req: Request, res: Response): Promise<Response> {
  const user = await deleteUser(String(req.params.id), req.user!.id);
  return sendSuccess(res, {
    message: 'User deleted successfully.',
    data: { user },
  });
}

export async function resetPassword(req: Request, res: Response): Promise<Response> {
  const result = await resetUserPassword(String(req.params.id), req.user!.id);
  return sendSuccess(res, {
    message: 'User password reset to initial pattern.',
    data: result,
  });
}

export async function batchCreate(req: Request, res: Response): Promise<Response> {
  const { users } = req.body as {
    users: Array<{ fullName: string; email: string; role: 'INSTRUCTOR' | 'STUDENT' }>;
  };
  const result = await batchCreateUsers(users, req.user!.id);
  return sendSuccess(res, {
    statusCode: 201,
    message: `Batch import completed: ${result.created.length} created, ${result.failed.length} failed.`,
    data: result,
  });
}
