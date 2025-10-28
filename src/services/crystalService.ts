import { api } from '@/lib/api';
import { Crystal } from '@/types';

export const crystalService = {
  // Report a new crystal spawn
  async reportCrystal(crystalData: Omit<Crystal, 'id' | 'reportedAt'>): Promise<string> {
    const response = await api.crystals.create(crystalData);
    return response.id;
  },

  // Get recent crystals for a server
  async getRecentCrystals(serverId: string, limitCount: number = 50): Promise<Crystal[]> {
    const crystals = await api.crystals.getAll(serverId);
    return crystals.slice(0, limitCount);
  },

  // Get crystals by color for a server
  async getCrystalsByColor(serverId: string, color: string): Promise<Crystal[]> {
    const crystals = await api.crystals.getAll(serverId);
    return crystals.filter((c: Crystal) => c.color === color).slice(0, 20);
  },

  // Subscribe to real-time crystal updates (polling-based)
  subscribeToCrystals(serverId: string, callback: (crystals: Crystal[]) => void): () => void {
    // For API-based approach, we'll use polling
    const intervalId = setInterval(async () => {
      const crystals = await this.getRecentCrystals(serverId, 50);
      callback(crystals);
    }, 5000); // Poll every 5 seconds

    // Return cleanup function
    return () => clearInterval(intervalId);
  },

  // Mark crystal as collected or expired (deletes it)
  async markCrystalAsCollectedOrExpired(crystalId: string, _status: 'collected' | 'expired'): Promise<void> {
    // Delete the crystal when it's marked as collected or expired
    await this.deleteCrystal(crystalId);
  },

  // Delete a crystal report
  async deleteCrystal(crystalId: string): Promise<void> {
    await api.crystals.delete(crystalId);
  },

  // Get active crystals only
  async getActiveCrystals(serverId: string): Promise<Crystal[]> {
    const crystals = await api.crystals.getAll(serverId);
    return crystals.filter((c: Crystal) => c.status === 'active');
  },
};