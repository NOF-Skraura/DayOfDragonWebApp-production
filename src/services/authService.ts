import { api } from '@/lib/api';

export interface LocalUser {
  id: string;
  uid: string; // Alias for id (for compatibility with Firebase User)
  email: string;
  displayName: string;
  createdAt: number;
  lastLogin: number;
  isAdmin?: boolean;
}

export interface AuthToken {
  token: string;
  user: LocalUser;
}

export const authService = {
  // Sign up a new user
  async signUp(email: string, password: string, displayName: string): Promise<AuthToken> {
    const response = await api.auth.signUp(email, password, displayName);
    
    // Store token in localStorage
    localStorage.setItem('auth_token', response.token);
    
    return response;
  },

  // Sign in existing user
  async signIn(email: string, password: string): Promise<AuthToken> {
    const response = await api.auth.signIn(email, password);
    
    // Store token in localStorage
    localStorage.setItem('auth_token', response.token);
    
    return response;
  },

  // Verify token and get current user
  async getCurrentUser(): Promise<LocalUser | null> {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        return null;
      }

      const response = await api.auth.getMe();
      return response.user;
    } catch (error) {
      // Token is invalid or expired
      localStorage.removeItem('auth_token');
      return null;
    }
  },

  // Sign out
  signOut(): void {
    localStorage.removeItem('auth_token');
  },

  // Get user by ID
  async getUserById(userId: string): Promise<LocalUser | null> {
    try {
      const user = await api.users.getById(userId);
      return {
        id: user.id,
        uid: user.id,
        email: user.email,
        displayName: user.display_name,
        createdAt: user.created_at,
        lastLogin: user.last_login,
      };
    } catch (error) {
      return null;
    }
  },

  // Update user profile
  async updateUser(userId: string, updates: { displayName?: string }): Promise<void> {
    await api.users.update(userId, updates);
  },

  // Change password
  async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    await api.auth.changePassword(oldPassword, newPassword);
  },
};