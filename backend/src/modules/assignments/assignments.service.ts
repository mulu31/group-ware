import type { AssignmentStatus, Prisma, UserRole } from '@prisma/client';
import { prisma } from '../../database/prisma.js';
import { AuthorizationError, NotFoundError } from '../../utils/errors.js';
import { recordAuditLog } from '../audit/audit.service.js';

export async function assertAssignmentAccess(assignmentId: string, userId: string, role: UserRole) {
  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: {
      project: { select: { id: true, title: true, groupId: true } },
    },
  });

  if (!assignment) {
    throw new NotFoundError('Assignment not found.');
  }

  if (role === 'STUDENT') {
    const membership = await prisma.groupMember.findFirst({
      where: { groupId: assignment.project.groupId, userId, leftAt: null },
    });
    if (!membership) {
      throw new AuthorizationError('You do not have access to this assignment.');
    }
  }

  return assignment;
}

export async function listAssignments(userId: string, role: UserRole) {
  const where: Prisma.AssignmentWhereInput =
    role === 'STUDENT'
      ? {
          project: {
            group: {
              members: {
                some: { userId, leftAt: null },
              },
            },
          },
        }
      : {};

  return prisma.assignment.findMany({
    where,
    include: {
      project: {
        select: {
          id: true,
          title: true,
          group: { select: { id: true, name: true } },
        },
      },
      createdBy: { select: { id: true, fullName: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getAssignmentById(assignmentId: string, userId: string, role: UserRole) {
  await assertAssignmentAccess(assignmentId, userId, role);

  return prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: {
      project: {
        select: {
          id: true,
          title: true,
          group: { select: { id: true, name: true } },
        },
      },
      createdBy: { select: { id: true, fullName: true } },
    },
  });
}

export async function createAssignment(
  input: {
    projectId: string;
    title: string;
    description?: string;
    maximumMarks: number;
    dueDate?: string;
  },
  actorId: string
) {
  const project = await prisma.project.findUnique({ where: { id: input.projectId } });
  if (!project) {
    throw new NotFoundError('Project not found.');
  }

  return prisma.$transaction(async (tx) => {
    const assignment = await tx.assignment.create({
      data: {
        projectId: input.projectId,
        createdById: actorId,
        title: input.title,
        description: input.description ?? null,
        maximumMarks: input.maximumMarks.toFixed(2),
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
        status: 'ACTIVE',
      },
    });

    await recordAuditLog(tx, {
      actorId,
      action: 'ASSIGNMENT_CREATED',
      entityType: 'Assignment',
      entityId: assignment.id,
      afterState: {
        projectId: assignment.projectId,
        title: assignment.title,
        maximumMarks: assignment.maximumMarks.toString(),
      },
    });

    return assignment;
  });
}

export async function updateAssignment(
  assignmentId: string,
  input: {
    title?: string;
    description?: string | null;
    maximumMarks?: number;
    dueDate?: string | null;
    status?: AssignmentStatus;
  },
  actorId: string
) {
  const existing = await prisma.assignment.findUnique({ where: { id: assignmentId } });
  if (!existing) {
    throw new NotFoundError('Assignment not found.');
  }

  const data: Prisma.AssignmentUpdateInput = {};
  if (input.title !== undefined) data.title = input.title;
  if (input.description !== undefined) data.description = input.description;
  if (input.maximumMarks !== undefined) data.maximumMarks = input.maximumMarks.toFixed(2);
  if (input.dueDate !== undefined) data.dueDate = input.dueDate ? new Date(input.dueDate) : null;
  if (input.status !== undefined) data.status = input.status;

  return prisma.$transaction(async (tx) => {
    const updated = await tx.assignment.update({
      where: { id: assignmentId },
      data,
    });

    await recordAuditLog(tx, {
      actorId,
      action: 'ASSIGNMENT_UPDATED',
      entityType: 'Assignment',
      entityId: assignmentId,
      beforeState: {
        title: existing.title,
        maximumMarks: existing.maximumMarks.toString(),
        status: existing.status,
      },
      afterState: {
        title: updated.title,
        maximumMarks: updated.maximumMarks.toString(),
        status: updated.status,
      },
    });

    return updated;
  });
}
