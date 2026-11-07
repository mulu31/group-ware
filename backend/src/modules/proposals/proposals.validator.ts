import { z } from 'zod';

export const projectIdParamSchema = z.object({
  id: z.string().uuid('Valid project ID is required.'),
});

export const proposalIdParamSchema = z.object({
  id: z.string().uuid('Valid proposal ID is required.'),
});

const proposalChangeInputSchema = z
  .object({
    operation: z.enum(['CREATE', 'UPDATE', 'DELETE']),
    projectElementId: z.string().uuid().optional(),
    elementType: z.string().trim().min(1).max(60).optional(),
    title: z.string().trim().min(1).max(160).optional(),
    proposedContent: z.record(z.unknown()).optional(),
  })
  .superRefine((val, ctx) => {
    if (val.operation === 'CREATE') {
      if (!val.elementType) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['elementType'],
          message: 'elementType is required for CREATE.',
        });
      }
      if (!val.title) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['title'],
          message: 'title is required for CREATE.',
        });
      }
    } else if (!val.projectElementId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['projectElementId'],
        message: 'projectElementId is required for UPDATE and DELETE.',
      });
    }
  });

export const createProposalSchema = z.object({
  title: z.string().trim().min(3, 'Proposal title is required.').max(160),
  description: z.string().trim().min(5, 'Proposal description is required.').max(2000),
  votingDeadline: z.string().datetime().optional(),
  changes: z.array(proposalChangeInputSchema).min(1, 'At least one change is required.'),
});

export const castVoteSchema = z.object({
  decision: z.enum(['APPROVE', 'REJECT']),
  comment: z.string().trim().max(1000).optional(),
});
