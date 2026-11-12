import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/response.js';
import {
  castVote,
  getProposalById,
  listProjectProposals,
  submitProposal,
  withdrawProposal,
} from './proposals.service.js';

export async function listByProject(req: Request, res: Response): Promise<Response> {
  const proposals = await listProjectProposals(
    String(req.params.id),
    req.user!.id,
    req.user!.role
  );
  return sendSuccess(res, {
    message: 'Proposals retrieved.',
    data: { proposals },
  });
}

export async function createForProject(req: Request, res: Response): Promise<Response> {
  const proposal = await submitProposal(String(req.params.id), req.body, req.user!.id);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Proposal submitted successfully.',
    data: { proposal },
  });
}

export async function getById(req: Request, res: Response): Promise<Response> {
  const proposal = await getProposalById(String(req.params.id), req.user!.id, req.user!.role);
  return sendSuccess(res, {
    message: 'Proposal retrieved.',
    data: { proposal },
  });
}

export async function vote(req: Request, res: Response): Promise<Response> {
  const result = await castVote(String(req.params.id), req.body, req.user!.id);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Vote recorded successfully.',
    data: result,
  });
}

export async function withdraw(req: Request, res: Response): Promise<Response> {
  const proposal = await withdrawProposal(String(req.params.id), req.user!.id);
  return sendSuccess(res, {
    message: 'Proposal withdrawn.',
    data: { proposal },
  });
}
