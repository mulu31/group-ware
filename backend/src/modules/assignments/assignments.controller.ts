import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response.js';
import {
  createAssignment,
  getAssignmentById,
  listAssignments,
  updateAssignment,
} from './assignments.service.js';

export async function list(req: Request, res: Response): Promise<Response> {
  const assignments = await listAssignments(req.user!.id, req.user!.role);
  return sendSuccess(res, {
    message: 'Assignments retrieved.',
    data: { assignments },
  });
}

export async function getById(req: Request, res: Response): Promise<Response> {
  const assignment = await getAssignmentById(String(req.params.id), req.user!.id, req.user!.role);
  return sendSuccess(res, {
    message: 'Assignment retrieved.',
    data: { assignment },
  });
}

export async function create(req: Request, res: Response): Promise<Response> {
  const assignment = await createAssignment(req.body, req.user!.id);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Assignment created successfully.',
    data: { assignment },
  });
}

export async function update(req: Request, res: Response): Promise<Response> {
  const assignment = await updateAssignment(String(req.params.id), req.body, req.user!.id);
  return sendSuccess(res, {
    message: 'Assignment updated successfully.',
    data: { assignment },
  });
}
