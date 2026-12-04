import { apiClient } from './api/client';
import type { ApiResponse, PageResponse } from '../types/api';

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  refId?: string;
  isRead: boolean;
  createdAt: string;
}

export const notificationService = {
  async getMyNotifications(page = 0, size = 15): Promise<PageResponse<NotificationItem>> {
    const res = await apiClient.get<ApiResponse<PageResponse<NotificationItem>>>(
      '/users/me/notifications',
      { params: { page, size } }
    );
    return res.data.data;
  },

  async getUnreadCount(): Promise<number> {
    const res = await apiClient.get<ApiResponse<{ count: number }>>('/users/me/notifications/unread-count');
    return res.data.data.count;
  },

  async markAsRead(id: string): Promise<NotificationItem> {
    const res = await apiClient.patch<ApiResponse<NotificationItem>>(`/users/me/notifications/${id}/read`);
    return res.data.data;
  },

  async markAllAsRead(): Promise<void> {
    await apiClient.patch('/users/me/notifications/read-all');
  },
};
