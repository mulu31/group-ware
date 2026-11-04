import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response.js';
import {
  addGroupMember,
  createGroup,
  getGroupById,
  listGroups,
  removeGroupMember,
  updateGroup,
} from './groups.service.js';

export async function list(req: Request, res: Response): Promise<Response> {
  const groups = await listGroups(req.user!.id, req.user!.role);
  return sendSuccess(res, {
    message: 'Groups retrieved.',
    data: { groups },
  });
}

export async function getById(req: Request, res: Response): Promise<Response> {
  const group = await getGroupById(String(req.params.id), req.user!.id, req.user!.role);
  return sendSuccess(res, {
    message: 'Group retrieved.',
    data: { group },
  });
}

export async function create(req: Request, res: Response): Promise<Response> {
  const group = await createGroup(req.body, req.user!.id);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Group created successfully.',
    data: { group },
  });
}

export async function update(req: Request, res: Response): Promise<Response> {
  const group = await updateGroup(String(req.params.id), req.body, req.user!.id);
  return sendSuccess(res, {
    message: 'Group updated successfully.',
    data: { group },
  });
}

export async function addMember(req: Request, res: Response): Promise<Response> {
  const member = await addGroupMember(String(req.params.id), req.body, req.user!.id);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Student assigned to group.',
    data: { member },
  });
}

export async function removeMember(req: Request, res: Response): Promise<Response> {
  await removeGroupMember(String(req.params.id), String(req.params.userId), req.user!.id);
  return sendSuccess(res, {
    message: 'Student removed from group.',
  });
}
