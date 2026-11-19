import type { PolicyStatus, Prisma, UserRole } from '@prisma/client';
import { prisma } from '../../database/prisma.js';
import {
  AuthorizationError,
  BusinessRuleError,
  ConflictError,
  NotFoundError,
} from '../../utils/errors.js';
import { recordAuditLog } from '../audit/audit.service.js';
import { assertAssignmentAccess } from '../assignments/assignments.service.js';
import { calculateAssessmentMath } from './assessment.logic.js';

const CALCULATION_VERSION = '1.0.0';

export async function listPolicies(assignmentId: string, userId: string, role: UserRole) {
  await assertAssignmentAccess(assignmentId, userId, role);

  return prisma.assessmentPolicy.findMany({
    where: { assignmentId },
    include: {
      weights: {
        include: {
          category: { select: { id: true, code: true, name: true } },
        },
      },
    },
    orderBy: { version: 'desc' },
  });
}

export async function createPolicy(
  assignmentId: string,
  input: { name: string; weights: Record<string, number>; activate: boolean },
  actorId: string
) {
  const assignment = await prisma.assignment.findUnique({ where: { id: assignmentId } });
  if (!assignment) {
    throw new NotFoundError('Assignment not found.');
  }

  const categories = await prisma.activityCategory.findMany();
  const categoryByCode = new Map(categories.map((c) => [c.code, c]));

  for (const code of Object.keys(input.weights)) {
    if (!categoryByCode.has(code)) {
      throw new BusinessRuleError(`Unknown activity category code: ${code}`);
    }
  }

  return prisma.$transaction(async (tx) => {
    const latest = await tx.assessmentPolicy.findFirst({
      where: { assignmentId },
      orderBy: { version: 'desc' },
      select: { version: true },
    });

    const nextVersion = (latest?.version ?? 0) + 1;

    if (input.activate) {
      await tx.assessmentPolicy.updateMany({
        where: { assignmentId, status: 'ACTIVE' },
        data: { status: 'ARCHIVED' },
      });
    }

    const policy = await tx.assessmentPolicy.create({
      data: {
        assignmentId,
        version: nextVersion,
        name: input.name,
        status: input.activate ? 'ACTIVE' : 'DRAFT',
        calculationConfig: {
          roundingPolicy: 'HALF_UP_2DP_LARGEST_REMAINDER',
          calculationVersion: CALCULATION_VERSION,
        },
        weights: {
          create: categories.map((cat) => ({
            categoryId: cat.id,
            weight: (input.weights[cat.code] ?? Number(cat.defaultWeight)).toFixed(4),
          })),
        },
      },
      include: {
        weights: { include: { category: { select: { id: true, code: true, name: true } } } },
      },
    });

    await recordAuditLog(tx, {
      actorId,
      action: 'ASSESSMENT_POLICY_CREATED',
      entityType: 'AssessmentPolicy',
      entityId: policy.id,
      afterState: { assignmentId, version: nextVersion, status: policy.status },
    });

    return policy;
  });
}

export async function updatePolicy(
  policyId: string,
  input: { name?: string; status?: PolicyStatus; weights?: Record<string, number> },
  actorId: string
) {
  const existing = await prisma.assessmentPolicy.findUnique({
    where: { id: policyId },
    include: { assessments: { where: { status: 'PUBLISHED' }, select: { id: true } } },
  });

  if (!existing) {
    throw new NotFoundError('Assessment policy not found.');
  }

  if (existing.assessments.length > 0) {
    throw new ConflictError(
      'Cannot modify a policy used by published assessments. Create a new policy version instead.'
    );
  }

  const categories = await prisma.activityCategory.findMany();
  const categoryByCode = new Map(categories.map((c) => [c.code, c]));

  return prisma.$transaction(async (tx) => {
    if (input.status === 'ACTIVE') {
      await tx.assessmentPolicy.updateMany({
        where: { assignmentId: existing.assignmentId, status: 'ACTIVE', id: { not: policyId } },
        data: { status: 'ARCHIVED' },
      });
    }

    if (input.weights) {
      for (const [code, val] of Object.entries(input.weights)) {
        const cat = categoryByCode.get(code);
        if (!cat) {
          throw new BusinessRuleError(`Unknown activity category code: ${code}`);
        }
        await tx.assessmentWeight.upsert({
          where: { policyId_categoryId: { policyId, categoryId: cat.id } },
          update: { weight: val.toFixed(4) },
          create: { policyId, categoryId: cat.id, weight: val.toFixed(4) },
        });
      }
    }

    const updated = await tx.assessmentPolicy.update({
      where: { id: policyId },
      data: {
        name: input.name,
        status: input.status,
      },
      include: {
        weights: { include: { category: { select: { id: true, code: true, name: true } } } },
      },
    });

    await recordAuditLog(tx, {
      actorId,
      action: 'ASSESSMENT_POLICY_UPDATED',
      entityType: 'AssessmentPolicy',
      entityId: policyId,
      afterState: { name: updated.name, status: updated.status },
    });

    return updated;
  });
}

async function resolvePolicyForAssignment(
  tx: Prisma.TransactionClient,
  assignmentId: string,
  policyId?: string
) {
  if (policyId) {
    const chosen = await tx.assessmentPolicy.findUnique({
      where: { id: policyId },
      include: { weights: { include: { category: true } } },
    });
    if (!chosen || chosen.assignmentId !== assignmentId) {
      throw new NotFoundError('Assessment policy not found for this assignment.');
    }
    return chosen;
  }

  const active = await tx.assessmentPolicy.findFirst({
    where: { assignmentId, status: 'ACTIVE' },
    include: { weights: { include: { category: true } } },
  });
  if (active) return active;

  // Auto-create default v1 policy from ActivityCategory defaultWeights
  const categories = await tx.activityCategory.findMany();
  return tx.assessmentPolicy.create({
    data: {
      assignmentId,
      version: 1,
      name: 'Default Assessment Policy v1',
      status: 'ACTIVE',
      calculationConfig: {
        roundingPolicy: 'HALF_UP_2DP_LARGEST_REMAINDER',
        calculationVersion: CALCULATION_VERSION,
      },
      weights: {
        create: categories.map((cat) => ({
          categoryId: cat.id,
          weight: cat.defaultWeight,
        })),
      },
    },
    include: { weights: { include: { category: true } } },
  });
}

async function executeCalculationTx(
  tx: Prisma.TransactionClient,
  input: {
    assignmentId: string;
    policyId?: string;
    actorId: string;
    previousAssessmentId?: string;
    reassessmentReason?: string;
  }
) {
  const assignment = await tx.assignment.findUnique({
    where: { id: input.assignmentId },
    include: {
      project: {
        include: {
          group: {
            include: {
              members: { where: { leftAt: null }, select: { userId: true } },
            },
          },
        },
      },
    },
  });

  if (!assignment) {
    throw new NotFoundError('Assignment not found.');
  }

  if (!input.previousAssessmentId) {
    const existingAssessment = await tx.assessment.findFirst({
      where: { assignmentId: input.assignmentId },
      select: { id: true, status: true },
    });
    if (existingAssessment) {
      throw new ConflictError(
        existingAssessment.status === 'PUBLISHED'
          ? 'An assessment is already published for this assignment. Use Reassess to create a new version.'
          : 'A draft assessment already exists for this assignment.'
      );
    }
  }

  const memberIds = assignment.project.group.members.map((m) => m.userId);
  if (memberIds.length === 0) {
    throw new BusinessRuleError('Group has no active members to assess.');
  }

  const policy = await resolvePolicyForAssignment(tx, input.assignmentId, input.policyId);
  const weightMap: Record<string, string> = {};
  for (const w of policy.weights) {
    weightMap[w.category.code] = w.weight.toString();
  }

  const contributions = await tx.contributionRecord.findMany({
    where: { assignmentId: input.assignmentId },
    include: { category: { select: { code: true } } },
  });

  const calc = calculateAssessmentMath({
    memberIds,
    weights: weightMap,
    maximumMarks: assignment.maximumMarks.toString(),
    contributions: contributions.map((c) => ({
      id: c.id,
      userId: c.userId,
      categoryCode: c.category.code,
      units: c.units.toString(),
      status: c.status,
    })),
  });

  if (calc.status === 'REQUIRES_REVIEW') {
    throw new BusinessRuleError(
      'Total eligible contribution score is zero. Instructor validation/review is required before calculation.'
    );
  }

  const assessment = await tx.assessment.create({
    data: {
      assignmentId: input.assignmentId,
      groupId: assignment.project.groupId,
      policyId: policy.id,
      status: 'DRAFT',
      maximumMarks: assignment.maximumMarks,
      previousAssessmentId: input.previousAssessmentId ?? null,
      reassessmentReason: input.reassessmentReason ?? null,
      results: {
        create: calc.results.map((r) => ({
          userId: r.userId,
          contributionScore: r.contributionScore,
          contributionPercentage: r.contributionPercentage,
          awardedMarks: r.awardedMarks,
        })),
      },
    },
    include: {
      policy: {
        select: {
          id: true,
          name: true,
          version: true,
          weights: {
            select: {
              weight: true,
              category: { select: { code: true, name: true } },
            },
          },
        },
      },
      results: {
        include: { user: { select: { id: true, fullName: true, email: true } } },
        orderBy: { awardedMarks: 'desc' },
      },
    },
  });

  await recordAuditLog(tx, {
    actorId: input.actorId,
    action: input.previousAssessmentId ? 'ASSESSMENT_REASSESSED' : 'ASSESSMENT_CALCULATED',
    entityType: 'Assessment',
    entityId: assessment.id,
    afterState: {
      assignmentId: input.assignmentId,
      policyId: policy.id,
      totalScore: calc.totalScore,
      reassessmentReason: input.reassessmentReason ?? null,
    },
  });

  return assessment;
}

export async function calculateAssessment(
  assignmentId: string,
  policyId: string | undefined,
  actorId: string
) {
  return prisma.$transaction((tx) =>
    executeCalculationTx(tx, { assignmentId, policyId, actorId })
  );
}

export async function publishAssessment(assessmentId: string, actorId: string) {
  return prisma.$transaction(async (tx) => {
    const locked = await tx.$queryRaw<Array<{ id: string; status: string }>>`
      SELECT id, status FROM "Assessment" WHERE id = ${assessmentId} FOR UPDATE
    `;

    if (!locked[0]) {
      throw new NotFoundError('Assessment not found.');
    }

    if (locked[0].status === 'PUBLISHED') {
      throw new ConflictError('Assessment is already published and immutable.');
    }

    const assessment = await tx.assessment.findUnique({
      where: { id: assessmentId },
      include: {
        policy: { include: { weights: { include: { category: true } } } },
        group: {
          include: {
            members: {
              where: { leftAt: null },
              include: { user: { select: { id: true, fullName: true, email: true } } },
            },
          },
        },
        results: true,
        assignment: { select: { id: true, title: true } },
      },
    });

    if (!assessment) {
      throw new NotFoundError('Assessment not found.');
    }

    const eligibleContributions = await tx.contributionRecord.findMany({
      where: { assignmentId: assessment.assignmentId, status: 'ELIGIBLE' },
      include: { category: { select: { code: true } } },
    });

    const snapshot = await tx.assessmentSnapshot.create({
      data: {
        assessmentId,
        snapshotVersion: 1,
        calculationVersion: CALCULATION_VERSION,
        policySnapshot: {
          id: assessment.policy.id,
          name: assessment.policy.name,
          version: assessment.policy.version,
          weights: assessment.policy.weights.map((w) => ({
            categoryCode: w.category.code,
            weight: w.weight.toString(),
          })),
        } as Prisma.InputJsonValue,
        membershipSnapshot: assessment.group.members.map((m) => ({
          userId: m.userId,
          fullName: m.user.fullName,
          memberRole: m.memberRole,
        })) as Prisma.InputJsonValue,
        inputSnapshot: eligibleContributions.map((c) => ({
          id: c.id,
          userId: c.userId,
          categoryCode: c.category.code,
          units: c.units.toString(),
        })) as Prisma.InputJsonValue,
        outputSnapshot: assessment.results.map((r) => ({
          userId: r.userId,
          contributionScore: r.contributionScore.toString(),
          contributionPercentage: r.contributionPercentage.toString(),
          awardedMarks: r.awardedMarks.toString(),
        })) as Prisma.InputJsonValue,
      },
    });

    const now = new Date();
    const published = await tx.assessment.update({
      where: { id: assessmentId },
      data: {
        status: 'PUBLISHED',
        publishedAt: now,
        publishedById: actorId,
      },
      include: {
        results: { include: { user: { select: { id: true, fullName: true, email: true } } } },
        snapshot: true,
      },
    });

    await tx.assignment.update({
      where: { id: assessment.assignmentId },
      data: { status: 'GRADED' },
    });

    await recordAuditLog(tx, {
      actorId,
      action: 'ASSESSMENT_PUBLISHED',
      entityType: 'Assessment',
      entityId: assessmentId,
      afterState: { snapshotId: snapshot.id, publishedAt: now.toISOString() },
    });

    const memberIds = assessment.group.members.map((m) => m.userId);
    if (memberIds.length > 0) {
      await tx.notification.createMany({
        data: memberIds.map((recipientId) => ({
          recipientId,
          type: 'ASSESSMENT_PUBLISHED',
          title: 'Assessment Results Published',
          message: `Individual marks for "${assessment.assignment.title}" have been published.`,
          resourceType: 'Assessment',
          resourceId: assessmentId,
        })),
      });
    }

    return published;
  });
}

export async function reassessAssessment(
  previousAssessmentId: string,
  input: { reason: string; policyId?: string },
  actorId: string
) {
  const prev = await prisma.assessment.findUnique({ where: { id: previousAssessmentId } });
  if (!prev) {
    throw new NotFoundError('Previous assessment not found.');
  }

  return prisma.$transaction((tx) =>
    executeCalculationTx(tx, {
      assignmentId: prev.assignmentId,
      policyId: input.policyId ?? prev.policyId,
      actorId,
      previousAssessmentId,
      reassessmentReason: input.reason,
    })
  );
}

export async function listAssessments(userId: string, role: UserRole) {
  const where: Prisma.AssessmentWhereInput =
    role === 'STUDENT'
      ? {
          status: 'PUBLISHED',
          group: {
            members: {
              some: { userId, leftAt: null },
            },
          },
        }
      : {};

  return prisma.assessment.findMany({
    where,
    include: {
      assignment: { select: { id: true, title: true } },
      group: { select: { id: true, name: true } },
      policy: {
        select: {
          id: true,
          name: true,
          version: true,
          weights: {
            select: {
              weight: true,
              category: { select: { code: true, name: true } },
            },
          },
        },
      },
      results: {
        where: role === 'STUDENT' ? { userId } : undefined,
        include: { user: { select: { id: true, fullName: true, email: true } } },
        orderBy: { awardedMarks: 'desc' },
      },
    },
    orderBy: { calculatedAt: 'desc' },
  });
}

export async function getAssessmentById(id: string, userId: string, role: UserRole) {
  const assessment = await prisma.assessment.findUnique({
    where: { id },
    include: {
      assignment: { select: { id: true, title: true } },
      group: { select: { id: true, name: true } },
      policy: {
        select: {
          id: true,
          name: true,
          version: true,
          weights: {
            select: {
              weight: true,
              category: { select: { code: true, name: true } },
            },
          },
        },
      },
      snapshot: true,
      results: {
        where: role === 'STUDENT' ? { userId } : undefined,
        include: { user: { select: { id: true, fullName: true, email: true } } },
        orderBy: { awardedMarks: 'desc' },
      },
    },
  });

  if (!assessment) {
    throw new NotFoundError('Assessment not found.');
  }

  if (role === 'STUDENT') {
    if (assessment.status !== 'PUBLISHED') {
      throw new AuthorizationError('Unpublished assessments are not visible to students.');
    }
    const member = await prisma.groupMember.findFirst({
      where: { groupId: assessment.groupId, userId, leftAt: null },
    });
    if (!member) {
      throw new AuthorizationError('You do not have access to this assessment.');
    }
  }

  return assessment;
}

export async function getAssessmentSnapshots(assessmentId: string, userId: string, role: UserRole) {
  const assessment = await getAssessmentById(assessmentId, userId, role);

  const history = await prisma.assessment.findMany({
    where: { assignmentId: assessment.assignmentId, groupId: assessment.groupId },
    include: {
      snapshot: true,
      policy: {
        select: {
          id: true,
          name: true,
          version: true,
          weights: {
            select: {
              weight: true,
              category: { select: { code: true, name: true } },
            },
          },
        },
      },
    },
    orderBy: { calculatedAt: 'desc' },
  });

  return history;
}
