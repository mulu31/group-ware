import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../database/prisma.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { NotFoundError } from '../../utils/errors.js';
import { sendSuccess } from '../../utils/response.js';

const router = Router();
const assignmentParamSchema = z.object({ id: z.string().uuid() });

router.use(requireAuth);

router.get(
  '/assignments/:id',
  requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'),
  validate({ params: assignmentParamSchema }),
  async (req: Request, res: Response) => {
    const assignmentId = String(req.params.id);
    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: {
        project: { include: { group: { select: { name: true } } } },
        contributions: {
          where: { status: 'ELIGIBLE' },
          include: {
            user: { select: { id: true, fullName: true, email: true } },
            category: { select: { code: true, name: true } },
          },
        },
        assessments: {
          include: {
            policy: { select: { name: true, version: true } },
            results: {
              include: { user: { select: { id: true, fullName: true, email: true } } },
            },
          },
          orderBy: { calculatedAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!assignment) {
      throw new NotFoundError('Assignment not found.');
    }

    return sendSuccess(res, {
      message: 'Assignment report generated.',
      data: {
        generatedAt: new Date().toISOString(),
        assignment: {
          id: assignment.id,
          title: assignment.title,
          maximumMarks: assignment.maximumMarks,
          groupName: assignment.project.group.name,
          projectTitle: assignment.project.title,
        },
        eligibleContributions: assignment.contributions,
        latestAssessment: assignment.assessments[0] ?? null,
      },
    });
  }
);

router.get('/audit-logs', requireRole('SYSTEM_ADMIN'), async (_req: Request, res: Response) => {
  const logs = await prisma.auditLog.findMany({
    include: { actor: { select: { id: true, fullName: true, email: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return sendSuccess(res, {
    message: 'Audit logs retrieved.',
    data: { logs },
  });
});

export default router;
