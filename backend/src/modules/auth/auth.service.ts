import crypto from 'node:crypto';
import argon2 from 'argon2';
import { prisma } from '../../database/prisma.js';
import { hashSessionToken } from '../../middleware/auth.js';
import {
  AuthenticationError,
  AuthorizationError,
  BusinessRuleError,
  NotFoundError,
} from '../../utils/errors.js';
import { recordAuditLog } from '../audit/audit.service.js';

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export async function loginUser(input: {
  email: string;
  password: string;
  userAgent?: string;
  ipAddress?: string;
}) {
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });

  if (!user) {
    throw new AuthenticationError('Invalid email or password.');
  }

  const valid = await argon2.verify(user.passwordHash, input.password);
  if (!valid) {
    throw new AuthenticationError('Invalid email or password.');
  }

  if (user.status !== 'ACTIVE') {
    throw new AuthenticationError('Account is inactive or suspended.');
  }

  const sessionToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(sessionToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.$transaction(async (tx) => {
    await tx.session.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
        userAgent: input.userAgent ?? null,
        ipAddress: input.ipAddress ?? null,
      },
    });

    await recordAuditLog(tx, {
      actorId: user.id,
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user.id,
      metadata: { ipAddress: input.ipAddress ?? null },
    });
  });

  return {
    sessionToken,
    expiresAt,
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      status: user.status,
      mustChangePassword: user.mustChangePassword,
      hasSecurityQuestion: Boolean(user.securityQuestion),
      securityQuestion: user.securityQuestion,
    },
  };
}

export async function logoutSession(sessionId: string, actorId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.session.update({
      where: { id: sessionId },
      data: { revokedAt: new Date() },
    });

    await recordAuditLog(tx, {
      actorId,
      action: 'USER_LOGOUT',
      entityType: 'Session',
      entityId: sessionId,
    });
  });
}

export async function getCurrentUserProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      status: true,
      mustChangePassword: true,
      securityQuestion: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw new NotFoundError('User not found.');
  }

  return {
    ...user,
    hasSecurityQuestion: Boolean(user.securityQuestion),
  };
}

export async function changeUserPassword(input: {
  userId: string;
  currentSessionId: string;
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: input.userId },
  });

  if (!user) {
    throw new NotFoundError('User not found.');
  }

  const valid = await argon2.verify(user.passwordHash, input.currentPassword);
  if (!valid) {
    throw new AuthenticationError('Current password is incorrect.');
  }

  const newHash = await argon2.hash(input.newPassword, { type: argon2.argon2id });

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: { passwordHash: newHash, mustChangePassword: false },
    });

    await tx.session.updateMany({
      where: {
        userId: user.id,
        id: { not: input.currentSessionId },
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });

    await recordAuditLog(tx, {
      actorId: user.id,
      action: 'PASSWORD_CHANGED',
      entityType: 'User',
      entityId: user.id,
    });
  });
}

export async function setSecurityQuestion(input: {
  userId: string;
  currentPassword: string;
  securityQuestion: string;
  securityAnswer: string;
}): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: input.userId } });
  if (!user) {
    throw new NotFoundError('User not found.');
  }
  if (user.role === 'SYSTEM_ADMIN') {
    throw new AuthorizationError('Security hints are restricted to students and instructors.');
  }

  const valid = await argon2.verify(user.passwordHash, input.currentPassword);
  if (!valid) {
    throw new AuthenticationError('Current password is incorrect.');
  }

  const normalizedAnswer = input.securityAnswer.trim().toLowerCase();
  const securityAnswerHash = await argon2.hash(normalizedAnswer, { type: argon2.argon2id });

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: {
        securityQuestion: input.securityQuestion.trim(),
        securityAnswerHash,
      },
    });

    await recordAuditLog(tx, {
      actorId: user.id,
      action: 'SECURITY_QUESTION_UPDATED',
      entityType: 'User',
      entityId: user.id,
    });
  });
}

export async function getSecurityQuestionForReset(email: string): Promise<{
  question: string;
  hints: Array<{ id: string; question: string }>;
}> {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    select: {
      role: true,
      status: true,
      securityQuestion: true,
      securityHints: {
        select: { id: true, question: true },
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (user?.role === 'SYSTEM_ADMIN') {
    throw new AuthorizationError(
      'Self-service hint-based password reset is restricted to students and instructors.'
    );
  }

  const hints = user?.securityHints ?? [];
  const primaryQuestion = hints[0]?.question ?? user?.securityQuestion;

  if (!user || user.status !== 'ACTIVE' || !primaryQuestion) {
    throw new BusinessRuleError(
      'Self-service password reset is unavailable. Ensure your account is active and has at least one security hint configured.'
    );
  }

  return {
    question: primaryQuestion,
    hints: hints.length > 0 ? hints : [{ id: 'legacy', question: primaryQuestion }],
  };
}

export async function resetPasswordWithSecurityAnswer(input: {
  email: string;
  hintId?: string;
  securityAnswer: string;
  newPassword: string;
}): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
    include: { securityHints: true },
  });

  if (user?.role === 'SYSTEM_ADMIN') {
    throw new AuthorizationError(
      'Self-service hint-based password reset is restricted to students and instructors.'
    );
  }

  if (!user || user.status !== 'ACTIVE') {
    throw new BusinessRuleError(
      'Self-service password reset is unavailable for this account. Contact an administrator.'
    );
  }

  const normalizedAnswer = input.securityAnswer.trim().toLowerCase();
  let verified = false;

  if (input.hintId && input.hintId !== 'legacy') {
    const targetHint = user.securityHints.find((h) => h.id === input.hintId);
    if (targetHint) {
      verified = await argon2.verify(targetHint.answerHash, normalizedAnswer);
    }
  } else if (user.securityHints.length > 0) {
    for (const h of user.securityHints) {
      if (await argon2.verify(h.answerHash, normalizedAnswer)) {
        verified = true;
        break;
      }
    }
  } else if (user.securityAnswerHash) {
    verified = await argon2.verify(user.securityAnswerHash, normalizedAnswer);
  } else {
    throw new BusinessRuleError(
      'Self-service password reset is unavailable for this account. Contact an administrator.'
    );
  }

  if (!verified) {
    throw new AuthenticationError('Incorrect security answer.');
  }

  const newHash = await argon2.hash(input.newPassword, { type: argon2.argon2id });

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: {
        passwordHash: newHash,
        mustChangePassword: false,
      },
    });

    await tx.session.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await recordAuditLog(tx, {
      actorId: user.id,
      action: 'PASSWORD_RESET_SELF',
      entityType: 'User',
      entityId: user.id,
    });
  });
}

export async function listSecurityHints(userId: string) {
  return prisma.userSecurityHint.findMany({
    where: { userId },
    select: { id: true, question: true, createdAt: true, updatedAt: true },
    orderBy: { createdAt: 'asc' },
  });
}

export async function createSecurityHint(input: {
  userId: string;
  currentPassword: string;
  question: string;
  answer: string;
}) {
  const user = await prisma.user.findUnique({
    where: { id: input.userId },
    include: { securityHints: { select: { id: true } } },
  });
  if (!user) throw new NotFoundError('User not found.');
  if (user.role === 'SYSTEM_ADMIN') {
    throw new AuthorizationError('Security hints are restricted to students and instructors.');
  }

  const valid = await argon2.verify(user.passwordHash, input.currentPassword);
  if (!valid) throw new AuthenticationError('Current password is incorrect.');

  if (user.securityHints.length >= 3) {
    throw new BusinessRuleError('Maximum of 3 security hints allowed per account.');
  }

  const answerHash = await argon2.hash(input.answer.trim().toLowerCase(), {
    type: argon2.argon2id,
  });

  return prisma.$transaction(async (tx) => {
    const hint = await tx.userSecurityHint.create({
      data: {
        userId: user.id,
        question: input.question.trim(),
        answerHash,
      },
      select: { id: true, question: true, createdAt: true, updatedAt: true },
    });

    await recordAuditLog(tx, {
      actorId: user.id,
      action: 'SECURITY_HINT_CREATED',
      entityType: 'UserSecurityHint',
      entityId: hint.id,
    });

    return hint;
  });
}

export async function updateSecurityHint(input: {
  userId: string;
  hintId: string;
  currentPassword: string;
  question: string;
  answer?: string;
}) {
  const [user, existing] = await Promise.all([
    prisma.user.findUnique({ where: { id: input.userId } }),
    prisma.userSecurityHint.findUnique({ where: { id: input.hintId } }),
  ]);

  if (!user) throw new NotFoundError('User not found.');
  if (!existing || existing.userId !== input.userId) {
    throw new NotFoundError('Security hint not found.');
  }

  const valid = await argon2.verify(user.passwordHash, input.currentPassword);
  if (!valid) throw new AuthenticationError('Current password is incorrect.');

  const answerHash = input.answer
    ? await argon2.hash(input.answer.trim().toLowerCase(), { type: argon2.argon2id })
    : undefined;

  return prisma.$transaction(async (tx) => {
    const updated = await tx.userSecurityHint.update({
      where: { id: input.hintId },
      data: {
        question: input.question.trim(),
        ...(answerHash ? { answerHash } : {}),
      },
      select: { id: true, question: true, createdAt: true, updatedAt: true },
    });

    await recordAuditLog(tx, {
      actorId: user.id,
      action: 'SECURITY_HINT_UPDATED',
      entityType: 'UserSecurityHint',
      entityId: updated.id,
    });

    return updated;
  });
}

export async function deleteSecurityHint(input: {
  userId: string;
  hintId: string;
  currentPassword: string;
}) {
  const [user, existing] = await Promise.all([
    prisma.user.findUnique({ where: { id: input.userId } }),
    prisma.userSecurityHint.findUnique({ where: { id: input.hintId } }),
  ]);

  if (!user) throw new NotFoundError('User not found.');
  if (!existing || existing.userId !== input.userId) {
    throw new NotFoundError('Security hint not found.');
  }

  const valid = await argon2.verify(user.passwordHash, input.currentPassword);
  if (!valid) throw new AuthenticationError('Current password is incorrect.');

  await prisma.$transaction(async (tx) => {
    await tx.userSecurityHint.delete({ where: { id: input.hintId } });
    await recordAuditLog(tx, {
      actorId: user.id,
      action: 'SECURITY_HINT_DELETED',
      entityType: 'UserSecurityHint',
      entityId: input.hintId,
    });
  });
}
