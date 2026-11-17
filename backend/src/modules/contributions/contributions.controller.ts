import type { Request, Response } from 'express';
import type { ContributionStatus } from '@prisma/client';
import { sendSuccess } from '../../utils/response.js';
import {
  getContributionById,
  listAssignmentContributions,
  listInstructorReviewQueue,
  listStudentChangelog,
  listUserContributions,
  validateContribution,
} from './contributions.service.js';

export async function listByAssignment(req: Request, res: Response): Promise<Response> {
  const contributions = await listAssignmentContributions(
    String(req.params.id),
    req.user!.id,
    req.user!.role
  );
  return sendSuccess(res, {
    message: 'Assignment contributions retrieved.',
    data: { contributions },
  });
}

export async function listByUser(req: Request, res: Response): Promise<Response> {
  const contributions = await listUserContributions(
    String(req.params.id),
    req.user!.id,
    req.user!.role
  );
  return sendSuccess(res, {
    message: 'User contributions retrieved.',
    data: { contributions },
  });
}

export async function listQueue(req: Request, res: Response): Promise<Response> {
  const status = req.query.status as ContributionStatus | undefined;
  const contributions = await listInstructorReviewQueue(status);
  return sendSuccess(res, {
    message: 'Contribution review queue retrieved.',
    data: { contributions },
  });
}

export async function listChangelog(_req: Request, res: Response): Promise<Response> {
  const entries = await listStudentChangelog();
  return sendSuccess(res, {
    message: 'Student change log retrieved.',
    data: { entries },
  });
}

export async function getById(req: Request, res: Response): Promise<Response> {
  const contribution = await getContributionById(
    String(req.params.id),
    req.user!.id,
    req.user!.role
  );
  return sendSuccess(res, {
    message: 'Contribution record retrieved.',
    data: { contribution },
  });
}

export async function validateRecord(req: Request, res: Response): Promise<Response> {
  const result = await validateContribution(String(req.params.id), req.body, req.user!.id);
  return sendSuccess(res, {
    message: 'Contribution validation recorded.',
    data: result,
  });
}

export async function rejectRecord(req: Request, res: Response): Promise<Response> {
  const { reason } = req.body as { reason: string };
  const result = await validateContribution(
    String(req.params.id),
    { decision: 'REJECTED', reason },
    req.user!.id
  );
  return sendSuccess(res, {
    message: 'Contribution rejected.',
    data: result,
  });
}
