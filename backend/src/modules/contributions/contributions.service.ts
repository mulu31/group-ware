import type { ContributionStatus, Prisma, UserRole, ValidationDecision } from '@prisma/client';
import { prisma } from '../../database/prisma.js';
import { AuthorizationError, NotFoundError } from '../../utils/errors.js';
import { recordAuditLog } from '../audit/audit.service.js';
import { assertAssignmentAccess } from '../assignments/assignments.service.js';

export async function createContributionCandidateFromActivity(
  tx: Prisma.TransactionClient,
  input: {
    activityEventId: string;
    userId: string;
    assignmentId: string | null;
    categoryCode: string;
    units: string;
  }
): Promise<void> {
  if (!input.assignmentId) {
    return;
  }

  const category = await tx.activityCategory.findUnique({
    where: { code: input.categoryCode },
    select: { id: true },
  });

  if (!category) {
    return;
  }

  await tx.contributionRecord.create({
    data: {
      activityEventId: input.activityEventId,
      userId: input.userId,
      assignmentId: input.assignmentId,
      categoryId: category.id,
      units: input.units,
      status: 'PENDING',
    },
  });
}

export async function listAssignmentContributions(
  assignmentId: string,
  userId: string,
  role: UserRole
) {
  await assertAssignmentAccess(assignmentId, userId, role);

  return prisma.contributionRecord.findMany({
    where: { assignmentId },
    include: {
      user: { select: { id: true, fullName: true, email: true } },
      category: { select: { id: true, code: true, name: true, defaultWeight: true } },
      activityEvent: {
        select: { id: true, eventType: true, resourceType: true, resourceId: true, createdAt: true },
      },
      validations: {
        include: {
          reviewer: { select: { id: true, fullName: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function listUserContributions(
  targetUserId: string,
  actorId: string,
  actorRole: UserRole
) {
  if (actorRole === 'STUDENT' && targetUserId !== actorId) {
    throw new AuthorizationError('Students can only view their own contribution records.');
  }

  return prisma.contributionRecord.findMany({
    where: { userId: targetUserId },
    include: {
      assignment: { select: { id: true, title: true } },
      category: { select: { id: true, code: true, name: true, defaultWeight: true } },
      activityEvent: {
        select: { id: true, eventType: true, resourceType: true, resourceId: true, createdAt: true },
      },
      validations: {
        include: {
          reviewer: { select: { id: true, fullName: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function listInstructorReviewQueue(statusFilter?: ContributionStatus) {
  const where: Prisma.ContributionRecordWhereInput = statusFilter
    ? { status: statusFilter }
    : {};

  const records = await prisma.contributionRecord.findMany({
    where,
    include: {
      user: { select: { id: true, fullName: true, email: true } },
      assignment: {
        select: {
          id: true,
          title: true,
          project: { select: { id: true, title: true, group: { select: { name: true } } } },
        },
      },
      category: { select: { id: true, code: true, name: true } },
      activityEvent: {
        select: {
          id: true,
          eventType: true,
          resourceType: true,
          resourceId: true,
          metadata: true,
          createdAt: true,
        },
      },
      validations: {
        include: { reviewer: { select: { id: true, fullName: true } } },
        orderBy: { createdAt: 'desc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const proposalIds = new Set<string>();
  for (const r of records) {
    const meta = r.activityEvent.metadata as Record<string, unknown> | null;
    if (meta && typeof meta.proposalId === 'string' && UUID_RE.test(meta.proposalId)) {
      proposalIds.add(meta.proposalId);
    } else if (
      r.activityEvent.resourceType === 'Proposal' &&
      r.activityEvent.resourceId &&
      UUID_RE.test(r.activityEvent.resourceId)
    ) {
      proposalIds.add(r.activityEvent.resourceId);
    }
  }

  const proposals =
    proposalIds.size > 0
      ? await prisma.proposal.findMany({
          where: { id: { in: Array.from(proposalIds) } },
          select: {
            id: true,
            title: true,
            status: true,
            baseProjectVersion: true,
            changes: {
              select: {
                id: true,
                operation: true,
                title: true,
                elementType: true,
                beforeContent: true,
                proposedContent: true,
              },
            },
          },
        })
      : [];

  const proposalMap = new Map(proposals.map((p) => [p.id, p]));

  return records.map((r) => {
    const meta = r.activityEvent.metadata as Record<string, unknown> | null;
    const pid =
      meta && typeof meta.proposalId === 'string'
        ? meta.proposalId
        : r.activityEvent.resourceType === 'Proposal'
          ? r.activityEvent.resourceId
          : null;
    return {
      ...r,
      proposal: pid ? (proposalMap.get(pid) ?? null) : null,
    };
  });
}

export async function listStudentChangelog() {
  return prisma.proposal.findMany({
    include: {
      createdBy: { select: { id: true, fullName: true, email: true } },
      project: {
        select: {
          id: true,
          title: true,
          group: { select: { id: true, name: true } },
        },
      },
      changes: {
        select: {
          id: true,
          operation: true,
          title: true,
          elementType: true,
          beforeContent: true,
          proposedContent: true,
        },
      },
      projectVersion: {
        select: { id: true, versionNumber: true, createdAt: true },
      },
      votes: {
        select: {
          id: true,
          decision: true,
          voter: { select: { id: true, fullName: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });
}

export async function getContributionById(id: string, actorId: string, actorRole: UserRole) {
  const record = await prisma.contributionRecord.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, fullName: true, email: true } },
      assignment: {
        select: {
          id: true,
          title: true,
          project: { select: { id: true, groupId: true } },
        },
      },
      category: true,
      activityEvent: true,
      validations: {
        include: { reviewer: { select: { id: true, fullName: true } } },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!record) {
    throw new NotFoundError('Contribution record not found.');
  }

  if (actorRole === 'STUDENT') {
    const membership = await prisma.groupMember.findFirst({
      where: {
        groupId: record.assignment.project.groupId,
        userId: actorId,
        leftAt: null,
      },
    });
    if (!membership) {
      throw new AuthorizationError('You do not have access to this contribution record.');
    }
  }

  return record;
}

const DECISION_TO_STATUS: Record<ValidationDecision, ContributionStatus> = {
  APPROVED: 'ELIGIBLE',
  REJECTED: 'REJECTED',
  NEEDS_REVIEW: 'NEEDS_REVIEW',
};

export async function validateContribution(
  id: string,
  input: {
    decision: ValidationDecision;
    reason: string;
    adjustedUnits?: number;
  },
  reviewerId: string
) {
  const existing = await prisma.contributionRecord.findUnique({
    where: { id },
    include: { category: { select: { name: true } } },
  });

  if (!existing) {
    throw new NotFoundError('Contribution record not found.');
  }

  const nextStatus = DECISION_TO_STATUS[input.decision];

  return prisma.$transaction(async (tx) => {
    const validation = await tx.contributionValidation.create({
      data: {
        contributionRecordId: id,
        reviewerId,
        decision: input.decision,
        reason: input.reason,
      },
    });

    const updated = await tx.contributionRecord.update({
      where: { id },
      data: {
        status: nextStatus,
        units: input.adjustedUnits !== undefined ? input.adjustedUnits.toFixed(4) : undefined,
      },
      include: {
        validations: {
          include: { reviewer: { select: { id: true, fullName: true } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    await recordAuditLog(tx, {
      actorId: reviewerId,
      action: 'CONTRIBUTION_VALIDATED',
      entityType: 'ContributionRecord',
      entityId: id,
      beforeState: { status: existing.status, units: existing.units.toString() },
      afterState: {
        status: updated.status,
        units: updated.units.toString(),
        decision: input.decision,
        reason: input.reason,
      },
    });

    await tx.notification.create({
      data: {
        recipientId: existing.userId,
        type: 'CONTRIBUTION_VALIDATED',
        title: `Contribution ${input.decision}`,
        message: `Your ${existing.category.name} contribution was marked ${nextStatus}: ${input.reason}`,
        resourceType: 'ContributionRecord',
        resourceId: id,
      },
    });

    return { contribution: updated, validation };
  });
}
