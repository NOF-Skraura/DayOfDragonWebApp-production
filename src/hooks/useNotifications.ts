import { useState, useEffect } from 'react';
import { CustomNotification } from '@/types';
import { notificationService } from '@/services/notificationService';
import { useServer } from '@/contexts/ServerContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/lib/toast';

export function useNotifications() {
  const { user } = useAuth();
  const { selectedServer } = useServer();
  const [notifications, setNotifications] = useState<CustomNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedServer || !user) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    loadNotifications();
  }, [selectedServer, user]);

  const loadNotifications = async () => {
    if (!selectedServer || !user) return;

    try {
      setLoading(true);
      setError(null);
      const data = await notificationService.getNotifications(selectedServer.id);
      setNotifications(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load notifications';
      setError(message);
      console.error('Error loading notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const createNotification = async (notifData: Omit<CustomNotification, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setError(null);
      if (!selectedServer) {
        throw new Error('No server selected');
      }
      const newNotification = await notificationService.createNotification({
        ...notifData,
        serverId: selectedServer.id,
      });
      setNotifications([...notifications, newNotification]);
      toast.success('Notification created successfully!');
      return newNotification;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create notification';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  const updateNotification = async (notificationId: string, updates: Partial<CustomNotification>) => {
    try {
      setError(null);
      const updated = await notificationService.updateNotification(notificationId, updates);
      setNotifications(notifications.map(n => n.id === notificationId ? updated : n));
      toast.success('Notification updated successfully!');
      return updated;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update notification';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      setError(null);
      await notificationService.deleteNotification(notificationId);
      setNotifications(notifications.filter(n => n.id !== notificationId));
      toast.success('Notification deleted successfully!');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete notification';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  const toggleNotification = async (notificationId: string, enabled: boolean) => {
    try {
      setError(null);
      const updated = await notificationService.toggleNotification(notificationId, enabled);
      setNotifications(notifications.map(n => n.id === notificationId ? updated : n));
      toast.success(`Notification ${enabled ? 'enabled' : 'disabled'}!`);
      return updated;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to toggle notification';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  return {
    notifications,
    loading,
    error,
    createNotification,
    updateNotification,
    deleteNotification,
    toggleNotification,
    refresh: loadNotifications,
  };
}