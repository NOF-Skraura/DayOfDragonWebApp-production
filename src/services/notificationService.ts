import { api } from '@/lib/api';
import { CustomNotification } from '@/types';

export const notificationService = {
  // Get all notifications for a user on a server
  async getNotifications(serverId: string): Promise<CustomNotification[]> {
    try {
      return await api.notifications.getAll(serverId);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return [];
    }
  },

  // Create a new notification
  async createNotification(notification: Omit<CustomNotification, 'id' | 'createdAt' | 'updatedAt'>): Promise<CustomNotification> {
    try {
      return await api.notifications.create(notification);
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  },

  // Update an existing notification
  async updateNotification(notificationId: string, updates: Partial<CustomNotification>): Promise<CustomNotification> {
    try {
      return await api.notifications.update(notificationId, updates);
    } catch (error) {
      console.error('Error updating notification:', error);
      throw error;
    }
  },

  // Delete a notification
  async deleteNotification(notificationId: string): Promise<void> {
    try {
      await api.notifications.delete(notificationId);
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  },

  // Toggle notification enabled status
  async toggleNotification(notificationId: string, enabled: boolean): Promise<CustomNotification> {
    try {
      return await api.notifications.toggle(notificationId, enabled);
    } catch (error) {
      console.error('Error toggling notification:', error);
      throw error;
    }
  },
};