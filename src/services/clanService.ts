import { api } from '@/lib/api';
import { Clan } from '@/types';

export const clanService = {
  // Create a new clan
  async createClan(clanData: Omit<Clan, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const response = await api.clans.create(clanData);
    return response.id;
  },

  // Get clan by ID
  async getClanById(clanId: string): Promise<Clan | null> {
    try {
      const clan = await api.clans.getById(clanId);
      return clan;
    } catch (error) {
      return null;
    }
  },

  // Get clans by server
  async getClansByServer(serverId: string): Promise<Clan[]> {
    const clans = await api.clans.getAll(serverId);
    return clans;
  },

  // Get user's clan on a server
  async getUserClan(_userId: string, serverId: string): Promise<Clan | null> {
    try {
      const clan = await api.clans.getMyClan(serverId);
      return clan;
    } catch (error) {
      return null;
    }
  },

  // Update clan
  async updateClan(clanId: string, updates: Partial<Clan>): Promise<void> {
    await api.clans.update(clanId, updates);
  },

  // Add member to clan
  async addMember(clanId: string, userId: string): Promise<void> {
    await api.clans.addMember(clanId, userId);
  },

  // Remove member from clan
  async removeMember(clanId: string, userId: string): Promise<void> {
    await api.clans.removeMember(clanId, userId);
  },

  // Promote to chieftain
  async promoteToChieftain(clanId: string, userId: string): Promise<void> {
    await api.clans.promoteMember(clanId, userId);
  },

  // Demote from chieftain
  async demoteFromChieftain(clanId: string, userId: string): Promise<void> {
    await api.clans.demoteMember(clanId, userId);
  },

  // Delete clan
  async deleteClan(clanId: string): Promise<void> {
    await api.clans.delete(clanId);
  },

  // Transfer leadership
  async transferLeadership(clanId: string, newChiefId: string, _oldChiefId: string): Promise<void> {
    // Note: This might need a dedicated API endpoint
    // For now, we'll update the clan with the new chief
    await api.clans.update(clanId, { chiefId: newChiefId });
  },
};