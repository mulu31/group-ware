import { prisma } from '../../database/prisma.js';
import { AuthorizationError, NotFoundError } from '../../utils/errors.js';

export async function listUserNotifications(userId: string) {
  const [items, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { recipientId: userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
    prisma.notification.count({
      where: { recipientId: userId, readAt: null },
    }),
  ]);

  return { items, unreadCount };
}

export async function markNotificationRead(id: string, userId: string) {
  const notif = await prisma.notification.findUnique({ where: { id } });
  if (!notif) {
    throw new NotFoundError('Notification not found.');
  }
  if (notif.recipientId !== userId) {
    throw new AuthorizationError('You cannot modify another user notification.');
  }

  return prisma.notification.update({
    where: { id },
    data: { readAt: notif.readAt ?? new Date() },
  });
}

export async function markAllNotificationsRead(userId: string) {
  const result = await prisma.notification.updateMany({
    where: { recipientId: userId, readAt: null },
    data: { readAt: new Date() },
  });
  return { updatedCount: result.count };
}
