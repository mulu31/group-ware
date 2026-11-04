import type { GroupMemberRole, GroupStatus, UserRole } from '@prisma/client';
import { prisma } from '../../database/prisma.js';
import {
  AuthorizationError,
  BusinessRuleError,
  ConflictError,
  NotFoundError,
} from '../../utils/errors.js';
import { recordAuditLog } from '../audit/audit.service.js';

export async function assertGroupAccess(groupId: string, userId: string, role: UserRole) {
  const group = await prisma.group.findUnique({
    where: { id: groupId },
  });

  if (!group) {
    throw new NotFoundError('Group not found.');
  }

  if (role === 'STUDENT') {
    const membership = await prisma.groupMember.findFirst({
      where: { groupId, userId, leftAt: null },
    });
    if (!membership) {
      throw new AuthorizationError('You do not have access to this group.');
    }
  }

  return group;
}

export async function listGroups(userId: string, role: UserRole) {
  const where =
    role === 'STUDENT'
      ? {
          members: {
            some: { userId, leftAt: null },
          },
        }
      : {};

  return prisma.group.findMany({
    where,
    include: {
      createdBy: { select: { id: true, fullName: true, email: true } },
      members: {
        where: { leftAt: null },
        include: {
          user: { select: { id: true, fullName: true, email: true, role: true } },
        },
        orderBy: { joinedAt: 'asc' },
      },
      projects: {
        select: { id: true, title: true, status: true, currentVersion: true },
        orderBy: { createdAt: 'desc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getGroupById(groupId: string, userId: string, role: UserRole) {
  await assertGroupAccess(groupId, userId, role);

  return prisma.group.findUnique({
    where: { id: groupId },
    include: {
      createdBy: { select: { id: true, fullName: true, email: true } },
      members: {
        where: { leftAt: null },
        include: {
          user: { select: { id: true, fullName: true, email: true, role: true } },
        },
        orderBy: { joinedAt: 'asc' },
      },
      projects: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });
}

export async function createGroup(
  input: { name: string; description?: string },
  actorId: string
) {
  return prisma.$transaction(async (tx) => {
    const group = await tx.group.create({
      data: {
        name: input.name,
        description: input.description ?? null,
        createdById: actorId,
        status: 'ACTIVE',
      },
    });

    await recordAuditLog(tx, {
      actorId,
      action: 'GROUP_CREATED',
      entityType: 'Group',
      entityId: group.id,
      afterState: { name: group.name, status: group.status },
    });

    return group;
  });
}

export async function updateGroup(
  groupId: string,
  input: { name?: string; description?: string | null; status?: GroupStatus },
  actorId: string
) {
  const existing = await prisma.group.findUnique({ where: { id: groupId } });
  if (!existing) {
    throw new NotFoundError('Group not found.');
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.group.update({
      where: { id: groupId },
      data: input,
    });

    await recordAuditLog(tx, {
      actorId,
      action: 'GROUP_UPDATED',
      entityType: 'Group',
      entityId: groupId,
      beforeState: { name: existing.name, status: existing.status },
      afterState: { name: updated.name, status: updated.status },
    });

    return updated;
  });
}

export async function addGroupMember(
  groupId: string,
  input: { userId: string; memberRole: GroupMemberRole },
  actorId: string
) {
  const [group, targetUser, existingMembership] = await Promise.all([
    prisma.group.findUnique({ where: { id: groupId } }),
    prisma.user.findUnique({ where: { id: input.userId } }),
    prisma.groupMember.findFirst({
      where: { groupId, userId: input.userId, leftAt: null },
    }),
  ]);

  if (!group) {
    throw new NotFoundError('Group not found.');
  }

  if (!targetUser) {
    throw new NotFoundError('Student user not found.');
  }

  if (targetUser.role !== 'STUDENT') {
    throw new BusinessRuleError('Only users with the STUDENT role can be assigned to a group.');
  }

  if (targetUser.status !== 'ACTIVE') {
    throw new BusinessRuleError('Inactive or suspended students cannot be assigned to a group.');
  }

  if (existingMembership) {
    throw new ConflictError('Student is already an active member of this group.');
  }

  if (input.memberRole === 'LEADER') {
    const existingLeader = await prisma.groupMember.findFirst({
      where: { groupId, memberRole: 'LEADER', leftAt: null },
    });
    if (existingLeader) {
      throw new ConflictError(
        'This group already has an active leader. Remove the existing leader before assigning a new one.'
      );
    }
  }

  return prisma.$transaction(async (tx) => {
    const member = await tx.groupMember.create({
      data: {
        groupId,
        userId: input.userId,
        memberRole: input.memberRole,
      },
      include: {
        user: { select: { id: true, fullName: true, email: true, role: true } },
      },
    });

    await recordAuditLog(tx, {
      actorId,
      action: 'GROUP_MEMBER_ADDED',
      entityType: 'GroupMember',
      entityId: member.id,
      afterState: { groupId, userId: input.userId, memberRole: input.memberRole },
    });

    return member;
  });
}

export async function removeGroupMember(groupId: string, userId: string, actorId: string) {
  const membership = await prisma.groupMember.findFirst({
    where: { groupId, userId, leftAt: null },
  });

  if (!membership) {
    throw new NotFoundError('Active group membership not found.');
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.groupMember.update({
      where: { id: membership.id },
      data: { leftAt: new Date() },
    });

    await recordAuditLog(tx, {
      actorId,
      action: 'GROUP_MEMBER_REMOVED',
      entityType: 'GroupMember',
      entityId: membership.id,
      afterState: { groupId, userId, leftAt: updated.leftAt?.toISOString() ?? null },
    });

    return updated;
  });
}
