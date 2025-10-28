// API client for backend communication

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'APIError';
  }
}

async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('auth_token');
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new APIError(response.status, error.error || 'Request failed');
  }

  return response.json();
}

export const api = {
  // Auth endpoints
  auth: {
    signUp: (email: string, password: string, displayName: string) =>
      fetchAPI('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email, password, displayName }),
      }),
    
    signIn: (email: string, password: string) =>
      fetchAPI('/auth/signin', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    
    getMe: () => fetchAPI('/auth/me'),
    
    changePassword: (oldPassword: string, newPassword: string) =>
      fetchAPI('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ oldPassword, newPassword }),
      }),
  },

  // Server endpoints
  servers: {
    getAll: () => fetchAPI('/servers'),
  },

  // Dragon endpoints
  dragons: {
    getAll: (serverId: string) => fetchAPI(`/dragons?serverId=${serverId}`),
    getAllUsers: (serverId: string) => fetchAPI(`/dragons/explore/all?serverId=${serverId}`),
    getById: (id: string) => fetchAPI(`/dragons/${id}`),
    create: (data: any) => fetchAPI('/dragons', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: string, data: any) => fetchAPI(`/dragons/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: string) => fetchAPI(`/dragons/${id}`, { method: 'DELETE' }),
  },

  // Nest endpoints
  nests: {
    getAll: (serverId: string) => fetchAPI(`/nests?serverId=${serverId}`),
    getById: (id: string) => fetchAPI(`/nests/${id}`),
    create: (data: any) => fetchAPI('/nests', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: string, data: any) => fetchAPI(`/nests/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: string) => fetchAPI(`/nests/${id}`, { method: 'DELETE' }),
  },

  // Crystal endpoints
  crystals: {
    getAll: (serverId: string) => fetchAPI(`/crystals?serverId=${serverId}`),
    getById: (id: string) => fetchAPI(`/crystals/${id}`),
    create: (data: any) => fetchAPI('/crystals', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    delete: (id: string) => fetchAPI(`/crystals/${id}`, { method: 'DELETE' }),
  },

  // Clan endpoints
  clans: {
    getAll: (serverId: string) => fetchAPI(`/clans?serverId=${serverId}`),
    getMyClan: (serverId: string) => fetchAPI(`/clans/my-clan?serverId=${serverId}`),
    getById: (id: string) => fetchAPI(`/clans/${id}`),
    getMembers: (id: string) => fetchAPI(`/clans/${id}/members`),
    create: (data: any) => fetchAPI('/clans', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: string, data: any) => fetchAPI(`/clans/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: string) => fetchAPI(`/clans/${id}`, { method: 'DELETE' }),
    addMember: (id: string, userId: string) => fetchAPI(`/clans/${id}/members`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    }),
    removeMember: (id: string, userId: string) => 
      fetchAPI(`/clans/${id}/members/${userId}`, { method: 'DELETE' }),
    leave: (id: string) => fetchAPI(`/clans/${id}/leave`, { method: 'POST' }),
    promoteMember: (id: string, userId: string) =>
      fetchAPI(`/clans/${id}/members/${userId}/promote`, { method: 'POST' }),
    demoteMember: (id: string, userId: string) =>
      fetchAPI(`/clans/${id}/members/${userId}/demote`, { method: 'POST' }),
  },

  // User endpoints
  users: {
    getById: (id: string) => fetchAPI(`/users/${id}`),
    search: (query: string) => fetchAPI(`/users/search?q=${encodeURIComponent(query)}`),
    update: (id: string, data: any) => fetchAPI(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    updatePrivacy: (id: string, privacySettings: any) => fetchAPI(`/users/${id}/privacy`, {
      method: 'PUT',
      body: JSON.stringify({ privacySettings }),
    }),
    updateServer: (id: string, serverId: string) => fetchAPI(`/users/${id}/server`, {
      method: 'PUT',
      body: JSON.stringify({ serverId }),
    }),
  },

  // Notification endpoints
  notifications: {
    getAll: (serverId: string) => fetchAPI(`/notifications?serverId=${serverId}`),
    create: (data: any) => fetchAPI('/notifications', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: string, data: any) => fetchAPI(`/notifications/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: string) => fetchAPI(`/notifications/${id}`, { method: 'DELETE' }),
    toggle: (id: string, enabled: boolean) => fetchAPI(`/notifications/${id}/toggle`, {
      method: 'PATCH',
      body: JSON.stringify({ enabled }),
    }),
  },

  // Admin endpoints
  admin: {
    getFeatures: () => fetchAPI('/admin/features'),
    toggleFeature: (featureName: string) => fetchAPI(`/admin/features/${featureName}/toggle`, {
      method: 'POST',
    }),
    setFeatureState: (featureName: string, enabled: boolean) => 
      fetchAPI(`/admin/features/${featureName}/state`, {
        method: 'PUT',
        body: JSON.stringify({ enabled }),
      }),
    getLogs: () => fetchAPI('/admin/logs'),
    isAdmin: () => fetchAPI('/admin/is-admin'),
  },
};

export { APIError };