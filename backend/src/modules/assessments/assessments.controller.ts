import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response.js';
import {
  calculateAssessment,
  createPolicy,
  getAssessmentById,
  getAssessmentSnapshots,
  listAssessments,
  listPolicies,
  publishAssessment,
  reassessAssessment,
  updatePolicy,
} from './assessments.service.js';

export async function getPolicies(req: Request, res: Response): Promise<Response> {
  const policies = await listPolicies(String(req.params.id), req.user!.id, req.user!.role);
  return sendSuccess(res, {
    message: 'Assessment policies retrieved.',
    data: { policies },
  });
}

export async function postPolicy(req: Request, res: Response): Promise<Response> {
  const policy = await createPolicy(String(req.params.id), req.body, req.user!.id);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Assessment policy created.',
    data: { policy },
  });
}

export async function patchPolicy(req: Request, res: Response): Promise<Response> {
  const policy = await updatePolicy(String(req.params.id), req.body, req.user!.id);
  return sendSuccess(res, {
    message: 'Assessment policy updated.',
    data: { policy },
  });
}

export async function calculate(req: Request, res: Response): Promise<Response> {
  const { policyId } = req.body as { policyId?: string };
  const assessment = await calculateAssessment(String(req.params.id), policyId, req.user!.id);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Assessment calculated successfully.',
    data: { assessment },
  });
}

export async function list(req: Request, res: Response): Promise<Response> {
  const assessments = await listAssessments(req.user!.id, req.user!.role);
  return sendSuccess(res, {
    message: 'Assessments retrieved.',
    data: { assessments },
  });
}

export async function getById(req: Request, res: Response): Promise<Response> {
  const assessment = await getAssessmentById(String(req.params.id), req.user!.id, req.user!.role);
  return sendSuccess(res, {
    message: 'Assessment retrieved.',
    data: { assessment },
  });
}

export async function publish(req: Request, res: Response): Promise<Response> {
  const assessment = await publishAssessment(String(req.params.id), req.user!.id);
  return sendSuccess(res, {
    message: 'Assessment published with immutable snapshot.',
    data: { assessment },
  });
}

export async function reassess(req: Request, res: Response): Promise<Response> {
  const assessment = await reassessAssessment(String(req.params.id), req.body, req.user!.id);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Reassessment calculated.',
    data: { assessment },
  });
}

export async function snapshots(req: Request, res: Response): Promise<Response> {
  const history = await getAssessmentSnapshots(String(req.params.id), req.user!.id, req.user!.role);
  return sendSuccess(res, {
    message: 'Assessment snapshot history retrieved.',
    data: { history },
  });
}
