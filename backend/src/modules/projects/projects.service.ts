import type { Prisma, ProjectStatus, UserRole } from '@prisma/client';
import { prisma } from '../../database/prisma.js';
import { AuthorizationError, NotFoundError } from '../../utils/errors.js';
import { recordAuditLog } from '../audit/audit.service.js';

export async function assertProjectAccess(projectId: string, userId: string, role: UserRole) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      group: { select: { id: true, name: true } },
    },
  });

  if (!project) {
    throw new NotFoundError('Project not found.');
  }

  if (role === 'STUDENT') {
    const membership = await prisma.groupMember.findFirst({
      where: { groupId: project.groupId, userId, leftAt: null },
    });
    if (!membership) {
      throw new AuthorizationError('You do not have access to this project.');
    }
  }

  return project;
}

export async function listProjects(userId: string, role: UserRole) {
  const where: Prisma.ProjectWhereInput =
    role === 'STUDENT'
      ? {
          group: {
            members: {
              some: { userId, leftAt: null },
            },
          },
        }
      : {};

  return prisma.project.findMany({
    where,
    include: {
      group: { select: { id: true, name: true } },
      _count: {
        select: {
          elements: true,
          assignments: true,
          proposals: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getProjectById(projectId: string, userId: string, role: UserRole) {
  await assertProjectAccess(projectId, userId, role);

  return prisma.project.findUnique({
    where: { id: projectId },
    include: {
      group: {
        include: {
          members: {
            where: { leftAt: null },
            include: {
              user: { select: { id: true, fullName: true, email: true } },
            },
          },
        },
      },
      elements: {
        where: { isDeleted: false },
        orderBy: { createdAt: 'asc' },
      },
      assignments: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });
}

export async function createProject(
  input: {
    groupId: string;
    title: string;
    description?: string;
    elements?: Array<{ elementType: string; title: string; content: Record<string, unknown> }>;
  },
  actorId: string
) {
  const group = await prisma.group.findUnique({ where: { id: input.groupId } });
  if (!group) {
    throw new NotFoundError('Group not found.');
  }

  const initialElements =
    input.elements && input.elements.length > 0
      ? input.elements
      : [
          {
            elementType: 'OVERVIEW',
            title: 'Project Overview',
            content: {
              summary: input.description || 'Initial project workspace overview.',
            },
          },
        ];

  return prisma.$transaction(async (tx) => {
    const project = await tx.project.create({
      data: {
        groupId: input.groupId,
        title: input.title,
        description: input.description ?? null,
        status: 'ACTIVE',
        currentVersion: 1,
      },
    });

    const createdElements = [];
    for (const el of initialElements) {
      const created = await tx.projectElement.create({
        data: {
          projectId: project.id,
          elementType: el.elementType,
          title: el.title,
          content: el.content as Prisma.InputJsonValue,
          version: 1,
        },
      });
      createdElements.push(created);
    }

    await tx.projectVersion.create({
      data: {
        projectId: project.id,
        versionNumber: 1,
        committedById: actorId,
        summary: 'Initial project creation',
        snapshot: {
          elements: createdElements.map((el) => ({
            id: el.id,
            elementType: el.elementType,
            title: el.title,
            content: el.content,
            version: el.version,
          })),
        } as Prisma.InputJsonValue,
      },
    });

    await recordAuditLog(tx, {
      actorId,
      action: 'PROJECT_CREATED',
      entityType: 'Project',
      entityId: project.id,
      afterState: {
        groupId: project.groupId,
        title: project.title,
        currentVersion: 1,
      },
    });

    return {
      ...project,
      elements: createdElements,
    };
  });
}

export async function updateProjectMetadata(
  projectId: string,
  input: { title?: string; description?: string | null; status?: ProjectStatus },
  actorId: string
) {
  const existing = await prisma.project.findUnique({ where: { id: projectId } });
  if (!existing) {
    throw new NotFoundError('Project not found.');
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.project.update({
      where: { id: projectId },
      data: input,
    });

    await recordAuditLog(tx, {
      actorId,
      action: 'PROJECT_METADATA_UPDATED',
      entityType: 'Project',
      entityId: projectId,
      beforeState: { title: existing.title, status: existing.status },
      afterState: { title: updated.title, status: updated.status },
    });

    return updated;
  });
}

export async function getProjectVersions(projectId: string, userId: string, role: UserRole) {
  await assertProjectAccess(projectId, userId, role);

  return prisma.projectVersion.findMany({
    where: { projectId },
    include: {
      committedBy: { select: { id: true, fullName: true, email: true } },
      proposal: { select: { id: true, title: true } },
    },
    orderBy: { versionNumber: 'desc' },
  });
}
