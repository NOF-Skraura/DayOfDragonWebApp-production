import { api } from '@/lib/api';
import { User } from '@/types';

export const userService = {
  // Get user by ID
  async getUserById(userId: string): Promise<User | null> {
    try {
      const user = await api.users.getById(userId);
      return {
        id: user.id,
        email: user.email,
        displayName: user.display_name || user.displayName,
        currentServerId: user.current_server_id || user.currentServerId,
        privacy: user.privacy || {
          showDragons: true,
          showNests: true,
          showClan: true,
          showProfile: true,
        },
        createdAt: user.created_at || user.createdAt,
        lastLogin: user.last_login || user.lastLogin,
      };
    } catch (error) {
      return null;
    }
  },

  // Search users by displayName or email
  async searchUsers(query: string): Promise<User[]> {
    try {
      if (!query || query.trim().length === 0) return [];
      const results = await api.users.search(query);
      return Array.isArray(results) ? results : results.users || [];
    } catch (error) {
      console.error('Error searching users:', error);
      return [];
    }
  },

  // Update user profile
  async updateUserProfile(userId: string, updates: Partial<User>): Promise<void> {
    await api.users.update(userId, updates);
  },

  // Update privacy settings
  async updatePrivacySettings(
    userId: string,
    privacy: Partial<User['privacy']>
  ): Promise<void> {
    await api.users.updatePrivacy(userId, privacy);
  },

  // Update last login
  async updateLastLogin(_userId: string): Promise<void> {
    // This might be handled automatically by the backend on authentication
    // If needed, we can add an endpoint for this
    console.log('Last login update handled by backend');
  },

  // Update current server
  async updateCurrentServer(userId: string, serverId: string): Promise<void> {
    await api.users.updateServer(userId, serverId);
  },
};