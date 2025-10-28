import { api } from '@/lib/api';
import { Nest } from '@/types';

export const nestService = {
  // Create a new nest
  async createNest(nestData: Omit<Nest, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const response = await api.nests.create(nestData);
    return response.id;
  },

  // Get all nests for a server
  async getNestsByServer(serverId: string): Promise<Nest[]> {
    const nests = await api.nests.getAll(serverId);
    return nests;
  },

  // Get nests by user
  async getNestsByUser(userId: string, serverId: string): Promise<Nest[]> {
    const nests = await api.nests.getAll(serverId);
    return nests.filter((n: Nest) => n.ownerId === userId);
  },

  // Get a single nest by ID
  async getNestById(nestId: string): Promise<Nest | null> {
    try {
      const nest = await api.nests.getById(nestId);
      return nest;
    } catch (error) {
      return null;
    }
  },

  // Update a nest
  async updateNest(nestId: string, updates: Partial<Nest>): Promise<void> {
    await api.nests.update(nestId, updates);
  },

  // Delete a nest
  async deleteNest(nestId: string): Promise<void> {
    await api.nests.delete(nestId);
  },

  // Subscribe to real-time nest updates for a server (polling-based)
  subscribeToNests(serverId: string, callback: (nests: Nest[]) => void): () => void {
    // For API-based approach, we'll use polling
    const intervalId = setInterval(async () => {
      const nests = await this.getNestsByServer(serverId);
      callback(nests);
    }, 5000); // Poll every 5 seconds

    // Return cleanup function
    return () => clearInterval(intervalId);
  },

  // Get active nests (not hatched)
  async getActiveNests(serverId: string): Promise<Nest[]> {
    const nests = await api.nests.getAll(serverId);
    return nests.filter((n: Nest) => n.status === 'active');
  },
};