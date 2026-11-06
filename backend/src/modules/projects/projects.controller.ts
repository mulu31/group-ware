import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response.js';
import {
  createProject,
  getProjectById,
  getProjectVersions,
  listProjects,
  updateProjectMetadata,
} from './projects.service.js';

export async function list(req: Request, res: Response): Promise<Response> {
  const projects = await listProjects(req.user!.id, req.user!.role);
  return sendSuccess(res, {
    message: 'Projects retrieved.',
    data: { projects },
  });
}

export async function getById(req: Request, res: Response): Promise<Response> {
  const project = await getProjectById(String(req.params.id), req.user!.id, req.user!.role);
  return sendSuccess(res, {
    message: 'Project retrieved.',
    data: { project },
  });
}

export async function create(req: Request, res: Response): Promise<Response> {
  const project = await createProject(req.body, req.user!.id);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Project created successfully.',
    data: { project },
  });
}

export async function update(req: Request, res: Response): Promise<Response> {
  const project = await updateProjectMetadata(String(req.params.id), req.body, req.user!.id);
  return sendSuccess(res, {
    message: 'Project updated successfully.',
    data: { project },
  });
}

export async function versions(req: Request, res: Response): Promise<Response> {
  const history = await getProjectVersions(String(req.params.id), req.user!.id, req.user!.role);
  return sendSuccess(res, {
    message: 'Project version history retrieved.',
    data: { versions: history },
  });
}
