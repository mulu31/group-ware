import { Prisma, type UserRole } from '@prisma/client';
import { prisma } from '../../database/prisma.js';
import {
  AuthorizationError,
  BusinessRuleError,
  ConflictError,
  NotFoundError,
} from '../../utils/errors.js';
import { recordAuditLog } from '../audit/audit.service.js';
import { assertProjectAccess } from '../projects/projects.service.js';
import { createContributionCandidateFromActivity } from '../contributions/contributions.service.js';
import { evaluateVotingOutcome } from './voting.logic.js';

interface ProposalChangeInput {
  operation: 'CREATE' | 'UPDATE' | 'DELETE';
  projectElementId?: string;
  elementType?: string;
  title?: string;
  proposedContent?: Record<string, unknown>;
}

async function resolveProjectAssignmentId(
  tx: Prisma.TransactionClient,
  projectId: string
): Promise<string | null> {
  const assignment = await tx.assignment.findFirst({
    where: { projectId, status: 'ACTIVE' },
    orderBy: { createdAt: 'desc' },
    select: { id: true },
  });
  return assignment?.id ?? null;
}

export async function submitProposal(
  projectId: string,
  input: {
    title: string;
    description: string;
    votingDeadline?: string;
    changes: ProposalChangeInput[];
  },
  actorId: string
) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      group: {
        include: {
          members: { where: { leftAt: null }, select: { userId: true } },
        },
      },
    },
  });

  if (!project) {
    throw new NotFoundError('Project not found.');
  }

  if (project.status !== 'ACTIVE') {
    throw new BusinessRuleError('Proposals can only be submitted to active projects.');
  }

  const isMember = project.group.members.some((m) => m.userId === actorId);
  if (!isMember) {
    throw new AuthorizationError('Only active group members can submit proposals.');
  }

  return prisma.$transaction(async (tx) => {
    const changeRows: Array<{
      projectElementId: string | null;
      operation: 'CREATE' | 'UPDATE' | 'DELETE';
      elementType: string | null;
      title: string | null;
      baseElementVersion: number | null;
      beforeContent: Prisma.InputJsonValue | undefined;
      proposedContent: Prisma.InputJsonValue | undefined;
    }> = [];

    for (const ch of input.changes) {
      if (ch.operation === 'CREATE') {
        changeRows.push({
          projectElementId: null,
          operation: 'CREATE',
          elementType: ch.elementType ?? 'SECTION',
          title: ch.title ?? 'Untitled Element',
          baseElementVersion: null,
          beforeContent: undefined,
          proposedContent: (ch.proposedContent ?? {}) as Prisma.InputJsonValue,
        });
      } else {
        const target = await tx.projectElement.findUnique({
          where: { id: ch.projectElementId! },
        });
        if (!target || target.projectId !== projectId || target.isDeleted) {
          throw new NotFoundError('Target project element not found in this project.');
        }

        changeRows.push({
          projectElementId: target.id,
          operation: ch.operation,
          elementType: ch.elementType ?? target.elementType,
          title: ch.title ?? target.title,
          baseElementVersion: target.version,
          beforeContent: target.content as Prisma.InputJsonValue,
          proposedContent:
            ch.operation === 'UPDATE'
              ? ((ch.proposedContent ?? target.content) as Prisma.InputJsonValue)
              : undefined,
        });
      }
    }

    const proposal = await tx.proposal.create({
      data: {
        projectId,
        createdById: actorId,
        baseProjectVersion: project.currentVersion,
        status: 'PENDING',
        title: input.title,
        description: input.description,
        votingDeadline: input.votingDeadline ? new Date(input.votingDeadline) : null,
        changes: {
          create: changeRows,
        },
      },
      include: {
        changes: true,
        createdBy: { select: { id: true, fullName: true, email: true } },
      },
    });

    const assignmentId = await resolveProjectAssignmentId(tx, projectId);

    const activity = await tx.activityEvent.create({
      data: {
        actorId,
        projectId,
        assignmentId,
        eventType: 'PROPOSAL_SUBMITTED',
        resourceType: 'Proposal',
        resourceId: proposal.id,
        metadata: {
          title: proposal.title,
          baseProjectVersion: proposal.baseProjectVersion,
          changeCount: changeRows.length,
        },
      },
    });

    await createContributionCandidateFromActivity(tx, {
      activityEventId: activity.id,
      userId: actorId,
      assignmentId,
      categoryCode: 'PROPOSAL',
      units: '1.0000',
    });

    await recordAuditLog(tx, {
      actorId,
      action: 'PROPOSAL_SUBMITTED',
      entityType: 'Proposal',
      entityId: proposal.id,
      afterState: {
        projectId,
        baseProjectVersion: proposal.baseProjectVersion,
        status: proposal.status,
      },
    });

    const peerIds = project.group.members
      .map((m) => m.userId)
      .filter((uid) => uid !== actorId);

    if (peerIds.length > 0) {
      await tx.notification.createMany({
        data: peerIds.map((recipientId) => ({
          recipientId,
          type: 'NEW_PROPOSAL',
          title: 'New Proposal Submitted',
          message: `A new proposal "${proposal.title}" requires your review and vote.`,
          resourceType: 'Proposal',
          resourceId: proposal.id,
        })),
      });
    }

    return proposal;
  });
}

export async function listProjectProposals(projectId: string, userId: string, role: UserRole) {
  const project = await assertProjectAccess(projectId, userId, role);

  const [proposals, activeMemberCount] = await Promise.all([
    prisma.proposal.findMany({
      where: { projectId },
      include: {
        createdBy: { select: { id: true, fullName: true, email: true } },
        changes: true,
        votes: {
          include: {
            voter: { select: { id: true, fullName: true, email: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.groupMember.count({
      where: { groupId: project.groupId, leftAt: null },
    }),
  ]);

  const eligibleVoters = Math.max(0, activeMemberCount - 1);

  return proposals.map((p) => {
    const approvals = p.votes.filter((v) => v.decision === 'APPROVE').length;
    const rejections = p.votes.filter((v) => v.decision === 'REJECT').length;
    const summary = evaluateVotingOutcome({ eligibleVoters, approvals, rejections });
    return {
      ...p,
      votingSummary: {
        eligibleVoters,
        approvals,
        rejections,
        requiredApprovals: summary.requiredApprovals,
      },
    };
  });
}

export async function getProposalById(proposalId: string, userId: string, role: UserRole) {
  const proposal = await prisma.proposal.findUnique({
    where: { id: proposalId },
    include: {
      project: { select: { id: true, title: true, groupId: true, currentVersion: true } },
      createdBy: { select: { id: true, fullName: true, email: true } },
      changes: {
        include: {
          projectElement: { select: { id: true, title: true, elementType: true, version: true } },
        },
      },
      votes: {
        include: {
          voter: { select: { id: true, fullName: true, email: true } },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!proposal) {
    throw new NotFoundError('Proposal not found.');
  }

  await assertProjectAccess(proposal.projectId, userId, role);

  const activeMemberCount = await prisma.groupMember.count({
    where: { groupId: proposal.project.groupId, leftAt: null },
  });
  const eligibleVoters = Math.max(0, activeMemberCount - 1);
  const approvals = proposal.votes.filter((v) => v.decision === 'APPROVE').length;
  const rejections = proposal.votes.filter((v) => v.decision === 'REJECT').length;
  const summary = evaluateVotingOutcome({ eligibleVoters, approvals, rejections });

  return {
    ...proposal,
    votingSummary: {
      eligibleVoters,
      approvals,
      rejections,
      requiredApprovals: summary.requiredApprovals,
    },
  };
}

export async function castVote(
  proposalId: string,
  input: { decision: 'APPROVE' | 'REJECT'; comment?: string },
  voterId: string
) {
  return prisma.$transaction(async (tx) => {
    const lockedRows = await tx.$queryRaw<
      Array<{
        id: string;
        status: string;
        projectId: string;
        createdById: string;
        baseProjectVersion: number;
        votingDeadline: Date | null;
        title: string;
      }>
    >`
      SELECT id, status, "projectId", "createdById", "baseProjectVersion", "votingDeadline", title
      FROM "Proposal"
      WHERE id = ${proposalId}
      FOR UPDATE
    `;

    const proposal = lockedRows[0];
    if (!proposal) {
      throw new NotFoundError('Proposal not found.');
    }

    if (proposal.status !== 'PENDING') {
      throw new ConflictError(`Proposal is already ${proposal.status} and cannot receive votes.`);
    }

    if (proposal.votingDeadline && proposal.votingDeadline <= new Date()) {
      throw new BusinessRuleError('Voting deadline for this proposal has passed.');
    }

    if (proposal.createdById === voterId) {
      throw new AuthorizationError('Proposal creators cannot vote on their own proposals.');
    }

    const project = await tx.project.findUnique({
      where: { id: proposal.projectId },
      select: { id: true, groupId: true, currentVersion: true, status: true },
    });

    if (!project) {
      throw new NotFoundError('Project not found.');
    }

    const activeMembers = await tx.groupMember.findMany({
      where: { groupId: project.groupId, leftAt: null },
      select: { userId: true },
    });

    const isEligibleMember = activeMembers.some((m) => m.userId === voterId);
    if (!isEligibleMember) {
      throw new AuthorizationError('Only active group members can vote on this proposal.');
    }

    let vote;
    try {
      vote = await tx.proposalVote.create({
        data: {
          proposalId,
          voterId,
          decision: input.decision,
          comment: input.comment ?? null,
        },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictError('You have already voted on this proposal.');
      }
      throw err;
    }

    const assignmentId = await resolveProjectAssignmentId(tx, proposal.projectId);

    const voteActivity = await tx.activityEvent.create({
      data: {
        actorId: voterId,
        projectId: proposal.projectId,
        assignmentId,
        eventType: input.decision === 'APPROVE' ? 'PROPOSAL_APPROVED_VOTE' : 'PROPOSAL_REJECTED_VOTE',
        resourceType: 'ProposalVote',
        resourceId: vote.id,
        metadata: { proposalId, decision: input.decision },
      },
    });

    await createContributionCandidateFromActivity(tx, {
      activityEventId: voteActivity.id,
      userId: voterId,
      assignmentId,
      categoryCode: input.decision === 'APPROVE' ? 'APPROVAL' : 'REJECTION',
      units: '1.0000',
    });

    await recordAuditLog(tx, {
      actorId: voterId,
      action: 'PROPOSAL_VOTED',
      entityType: 'ProposalVote',
      entityId: vote.id,
      afterState: { proposalId, decision: input.decision },
    });

    const allVotes = await tx.proposalVote.findMany({
      where: { proposalId },
      select: { decision: true },
    });

    const eligibleVoters = activeMembers.filter((m) => m.userId !== proposal.createdById).length;
    const approvals = allVotes.filter((v) => v.decision === 'APPROVE').length;
    const rejections = allVotes.filter((v) => v.decision === 'REJECT').length;

    const evaluation = evaluateVotingOutcome({ eligibleVoters, approvals, rejections });
    let finalProposalStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CONFLICTED' = 'PENDING';

    if (evaluation.outcome === 'REJECTED') {
      finalProposalStatus = 'REJECTED';
      await tx.proposal.update({
        where: { id: proposalId },
        data: { status: 'REJECTED', decidedAt: new Date() },
      });

      await recordAuditLog(tx, {
        actorId: voterId,
        action: 'PROPOSAL_REJECTED',
        entityType: 'Proposal',
        entityId: proposalId,
        afterState: { approvals, rejections, eligibleVoters },
      });

      await tx.notification.create({
        data: {
          recipientId: proposal.createdById,
          type: 'PROPOSAL_REJECTED',
          title: 'Proposal Rejected',
          message: `Your proposal "${proposal.title}" did not achieve the required majority.`,
          resourceType: 'Proposal',
          resourceId: proposalId,
        },
      });
    } else if (evaluation.outcome === 'APPROVED') {
      // Lock the project row and verify element versions before atomic commit
      await tx.$queryRaw`SELECT id FROM "Project" WHERE id = ${proposal.projectId} FOR UPDATE`;

      const latestProject = await tx.project.findUnique({
        where: { id: proposal.projectId },
        select: { currentVersion: true },
      });

      const changes = await tx.proposalChange.findMany({
        where: { proposalId },
        orderBy: { createdAt: 'asc' },
      });

      let hasConflict = false;
      for (const ch of changes) {
        if (ch.operation === 'UPDATE' || ch.operation === 'DELETE') {
          const target = await tx.projectElement.findUnique({
            where: { id: ch.projectElementId! },
          });
          if (
            !target ||
            target.isDeleted ||
            target.version !== ch.baseElementVersion
          ) {
            hasConflict = true;
            break;
          }
        }
      }

      if (hasConflict) {
        finalProposalStatus = 'CONFLICTED';
        await tx.proposal.update({
          where: { id: proposalId },
          data: { status: 'CONFLICTED', decidedAt: new Date() },
        });

        await recordAuditLog(tx, {
          actorId: voterId,
          action: 'PROPOSAL_CONFLICTED',
          entityType: 'Proposal',
          entityId: proposalId,
          afterState: {
            baseProjectVersion: proposal.baseProjectVersion,
            currentProjectVersion: latestProject?.currentVersion,
          },
        });

        await tx.notification.create({
          data: {
            recipientId: proposal.createdById,
            type: 'PROPOSAL_CONFLICTED',
            title: 'Proposal Version Conflict',
            message: `Proposal "${proposal.title}" conflicted with newer committed changes and was not applied.`,
            resourceType: 'Proposal',
            resourceId: proposalId,
          },
        });
      } else {
        // Apply all changes atomically
        for (const ch of changes) {
          if (ch.operation === 'CREATE') {
            await tx.projectElement.create({
              data: {
                projectId: proposal.projectId,
                elementType: ch.elementType ?? 'SECTION',
                title: ch.title ?? 'Untitled',
                content: (ch.proposedContent ?? {}) as Prisma.InputJsonValue,
                version: 1,
              },
            });
          } else if (ch.operation === 'UPDATE') {
            await tx.projectElement.update({
              where: { id: ch.projectElementId! },
              data: {
                title: ch.title ?? undefined,
                content: (ch.proposedContent ?? {}) as Prisma.InputJsonValue,
                version: { increment: 1 },
              },
            });
          } else if (ch.operation === 'DELETE') {
            await tx.projectElement.update({
              where: { id: ch.projectElementId! },
              data: {
                isDeleted: true,
                version: { increment: 1 },
              },
            });
          }
        }

        const newVersionNumber = (latestProject?.currentVersion ?? proposal.baseProjectVersion) + 1;
        await tx.project.update({
          where: { id: proposal.projectId },
          data: { currentVersion: newVersionNumber },
        });

        const currentElements = await tx.projectElement.findMany({
          where: { projectId: proposal.projectId, isDeleted: false },
          orderBy: { createdAt: 'asc' },
        });

        await tx.projectVersion.create({
          data: {
            projectId: proposal.projectId,
            versionNumber: newVersionNumber,
            proposalId,
            committedById: proposal.createdById,
            summary: proposal.title,
            snapshot: {
              elements: currentElements.map((el) => ({
                id: el.id,
                elementType: el.elementType,
                title: el.title,
                content: el.content,
                version: el.version,
              })),
            } as Prisma.InputJsonValue,
          },
        });

        const now = new Date();
        finalProposalStatus = 'APPROVED';
        await tx.proposal.update({
          where: { id: proposalId },
          data: {
            status: 'APPROVED',
            decidedAt: now,
            committedAt: now,
          },
        });

        const commitActivity = await tx.activityEvent.create({
          data: {
            actorId: proposal.createdById,
            projectId: proposal.projectId,
            assignmentId,
            eventType: 'PROPOSAL_COMMITTED',
            resourceType: 'Proposal',
            resourceId: proposalId,
            metadata: {
              versionNumber: newVersionNumber,
              approvals,
              eligibleVoters,
            },
          },
        });

        await createContributionCandidateFromActivity(tx, {
          activityEventId: commitActivity.id,
          userId: proposal.createdById,
          assignmentId,
          categoryCode: 'MODIFICATION',
          units: '1.0000',
        });

        await recordAuditLog(tx, {
          actorId: proposal.createdById,
          action: 'PROPOSAL_COMMITTED',
          entityType: 'Proposal',
          entityId: proposalId,
          afterState: { versionNumber: newVersionNumber },
        });

        await tx.notification.createMany({
          data: activeMembers.map((m) => ({
            recipientId: m.userId,
            type: 'PROPOSAL_COMMITTED',
            title: 'Proposal Approved & Committed',
            message: `Proposal "${proposal.title}" passed majority vote and created project v${newVersionNumber}.`,
            resourceType: 'Proposal',
            resourceId: proposalId,
          })),
        });
      }
    }

    return {
      vote,
      proposalStatus: finalProposalStatus,
      votingSummary: {
        eligibleVoters,
        approvals,
        rejections,
        requiredApprovals: evaluation.requiredApprovals,
      },
    };
  });
}

export async function withdrawProposal(proposalId: string, actorId: string) {
  const proposal = await prisma.proposal.findUnique({ where: { id: proposalId } });
  if (!proposal) {
    throw new NotFoundError('Proposal not found.');
  }

  if (proposal.createdById !== actorId) {
    throw new AuthorizationError('Only the proposal creator can withdraw this proposal.');
  }

  if (proposal.status !== 'PENDING') {
    throw new ConflictError('Only pending proposals can be withdrawn.');
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.proposal.update({
      where: { id: proposalId },
      data: { status: 'WITHDRAWN', decidedAt: new Date() },
    });

    await recordAuditLog(tx, {
      actorId,
      action: 'PROPOSAL_WITHDRAWN',
      entityType: 'Proposal',
      entityId: proposalId,
    });

    return updated;
  });
}
