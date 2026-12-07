import { apiClient } from '../../../services/apiClient.ts';

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  resourceType: string | null;
  resourceId: string | null;
  readAt: string | null;
  createdAt: string;
}

export const notificationService = {
  async list(): Promise<{ items: NotificationItem[]; unreadCount: number }> {
    const res = await apiClient.get<{ items: NotificationItem[]; unreadCount: number }>(
      '/notifications'
    );
    return res.data!;
  },

  async markRead(id: string): Promise<void> {
    await apiClient.patch(`/notifications/${id}/read`);
  },

  async markAllRead(): Promise<void> {
    await apiClient.patch('/notifications/read-all');
  },
};
