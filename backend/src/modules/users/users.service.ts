import argon2 from 'argon2';
import { Prisma, type AccountStatus, type UserRole } from '@prisma/client';
import { prisma } from '../../database/prisma.js';
import { BusinessRuleError, ConflictError, NotFoundError } from '../../utils/errors.js';
import { recordAuditLog } from '../audit/audit.service.js';

const ALL_ROLES: UserRole[] = ['SYSTEM_ADMIN', 'INSTRUCTOR', 'STUDENT'];
const ALL_STATUSES: AccountStatus[] = ['ACTIVE', 'INACTIVE', 'SUSPENDED'];

function buildInitialPassword(fullName: string, role: UserRole): string {
  const firstWord = fullName.trim().split(/\s+/)[0] ?? '';
  const cleanFirst = firstWord.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user';
  const roleSlug = role === 'SYSTEM_ADMIN' ? 'admin' : role.toLowerCase();
  const randomDigits = Math.floor(10000 + Math.random() * 90000);
  const yearShort = String(new Date().getFullYear()).slice(-2);
  return `${cleanFirst}${roleSlug}${randomDigits}@ambo-${yearShort}`;
}

const userSelect = {
  id: true,
  fullName: true,
  email: true,
  role: true,
  status: true,
  createdAt: true,
  updatedAt: true,
} as const;

export async function listUsers(filters: {
  role?: UserRole;
  status?: AccountStatus;
  search?: string;
  sortBy?: 'fullName' | 'email' | 'role' | 'status' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page: number;
  limit: number;
}) {
  const where: Prisma.UserWhereInput = {};
  if (filters.role) where.role = filters.role;
  if (filters.status) where.status = filters.status;
  if (filters.search) {
    const upperSearch = filters.search.toUpperCase();
    const matchingRoles = ALL_ROLES.filter((r) => r.includes(upperSearch));
    const matchingStatuses = ALL_STATUSES.filter((s) => s.includes(upperSearch));

    where.OR = [
      { fullName: { contains: filters.search, mode: 'insensitive' } },
      { email: { contains: filters.search, mode: 'insensitive' } },
      ...(matchingRoles.length > 0 ? [{ role: { in: matchingRoles } }] : []),
      ...(matchingStatuses.length > 0 ? [{ status: { in: matchingStatuses } }] : []),
    ];
  }

  const sortBy = filters.sortBy ?? 'createdAt';
  const sortOrder = filters.sortOrder ?? 'desc';
  const skip = (filters.page - 1) * filters.limit;

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: userSelect,
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: filters.limit,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit),
    },
  };
}

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: userSelect,
  });

  if (!user) {
    throw new NotFoundError('User not found.');
  }

  return user;
}

export async function createUser(
  input: { fullName: string; email: string; password: string; role: UserRole },
  actorId: string
) {
  if (input.role === 'SYSTEM_ADMIN') {
    throw new BusinessRuleError('System Administrator accounts cannot be registered.');
  }

  const existing = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });

  if (existing) {
    throw new ConflictError('A user with this email already exists.');
  }

  const passwordHash = await argon2.hash(input.password, { type: argon2.argon2id });

  return prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        fullName: input.fullName,
        email: input.email.toLowerCase(),
        passwordHash,
        role: input.role,
        status: 'ACTIVE',
        mustChangePassword: true,
      },
      select: userSelect,
    });

    await recordAuditLog(tx, {
      actorId,
      action: 'USER_CREATED',
      entityType: 'User',
      entityId: created.id,
      afterState: {
        fullName: created.fullName,
        email: created.email,
        role: created.role,
        status: created.status,
      },
    });

    return created;
  });
}

export async function updateUser(
  id: string,
  input: { fullName?: string; role?: UserRole; status?: AccountStatus },
  actorId: string
) {
  const existing = await prisma.user.findUnique({
    where: { id },
    select: userSelect,
  });

  if (!existing) {
    throw new NotFoundError('User not found.');
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.user.update({
      where: { id },
      data: input,
      select: userSelect,
    });

    if (input.status && input.status !== 'ACTIVE') {
      await tx.session.updateMany({
        where: { userId: id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }

    await recordAuditLog(tx, {
      actorId,
      action: 'USER_UPDATED',
      entityType: 'User',
      entityId: id,
      beforeState: {
        fullName: existing.fullName,
        role: existing.role,
        status: existing.status,
      },
      afterState: {
        fullName: updated.fullName,
        role: updated.role,
        status: updated.status,
      },
    });

    return updated;
  });
}

export async function deleteUser(id: string, actorId: string) {
  if (id === actorId) {
    throw new BusinessRuleError('You cannot delete your own administrator account.');
  }

  const existing = await prisma.user.findUnique({
    where: { id },
    select: userSelect,
  });

  if (!existing) {
    throw new NotFoundError('User not found.');
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.session.deleteMany({ where: { userId: id } });
      await tx.notification.deleteMany({ where: { recipientId: id } });
      await tx.auditLog.updateMany({ where: { actorId: id }, data: { actorId: null } });
      await tx.user.delete({ where: { id } });

      await recordAuditLog(tx, {
        actorId,
        action: 'USER_DELETED',
        entityType: 'User',
        entityId: id,
        beforeState: {
          fullName: existing.fullName,
          email: existing.email,
          role: existing.role,
          status: existing.status,
        },
      });
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2003') {
      throw new BusinessRuleError(
        'Cannot delete user with existing academic history (groups, proposals, contributions, or assessments). Deactivate the account instead.'
      );
    }
    throw err;
  }

  return existing;
}

export async function resetUserPassword(id: string, actorId: string) {
  const existing = await prisma.user.findUnique({
    where: { id },
    select: userSelect,
  });

  if (!existing) {
    throw new NotFoundError('User not found.');
  }

  const initialPassword = buildInitialPassword(existing.fullName, existing.role);
  const passwordHash = await argon2.hash(initialPassword, { type: argon2.argon2id });

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id },
      data: {
        passwordHash,
        mustChangePassword: existing.role !== 'SYSTEM_ADMIN',
      },
    });

    await tx.session.updateMany({
      where: { userId: id, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await recordAuditLog(tx, {
      actorId,
      action: 'USER_PASSWORD_RESET',
      entityType: 'User',
      entityId: id,
      afterState: { resetBy: actorId },
    });
  });

  return { user: existing, initialPassword };
}

export async function batchCreateUsers(
  rows: Array<{ fullName: string; email: string; role: 'INSTRUCTOR' | 'STUDENT' }>,
  actorId: string
) {
  const existingUsers = await prisma.user.findMany({
    where: { email: { in: rows.map((r) => r.email.toLowerCase()) } },
    select: { email: true },
  });
  const existingEmails = new Set(existingUsers.map((u) => u.email.toLowerCase()));
  const seenInBatch = new Set<string>();

  const created: Array<{
    id: string;
    fullName: string;
    email: string;
    role: UserRole;
    initialPassword: string;
  }> = [];
  const failed: Array<{ row: number; email: string; reason: string }> = [];

  for (let i = 0; i < rows.length; i++) {
    const item = rows[i];
    const email = item.email.toLowerCase();
    const rowNumber = i + 1;

    if (existingEmails.has(email) || seenInBatch.has(email)) {
      failed.push({ row: rowNumber, email, reason: 'Email already exists or duplicated in file.' });
      continue;
    }

    seenInBatch.add(email);
    const initialPassword = buildInitialPassword(item.fullName, item.role);
    const passwordHash = await argon2.hash(initialPassword, { type: argon2.argon2id });

    try {
      const user = await prisma.user.create({
        data: {
          fullName: item.fullName,
          email,
          passwordHash,
          role: item.role,
          status: 'ACTIVE',
          mustChangePassword: true,
        },
        select: userSelect,
      });
      created.push({
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        initialPassword,
      });
    } catch {
      failed.push({ row: rowNumber, email, reason: 'Database error creating user.' });
    }
  }

  if (created.length > 0) {
    await recordAuditLog(prisma, {
      actorId,
      action: 'USERS_BATCH_CREATED',
      entityType: 'User',
      afterState: { createdCount: created.length, failedCount: failed.length },
    });
  }

  return { created, failed };
}
