import { api } from '@/lib/api';
import { Dragon } from '@/types';

export const dragonService = {
  // Create a new dragon
  async createDragon(dragonData: Omit<Dragon, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const response = await api.dragons.create(dragonData);
    return response.id;
  },

  // Get all dragons for a user on a specific server
  async getDragonsByUserAndServer(_userId: string, serverId: string): Promise<Dragon[]> {
    const dragons = await api.dragons.getAll(serverId);
    return dragons;
  },

  // Get a single dragon by ID
  async getDragonById(dragonId: string): Promise<Dragon | null> {
    try {
      const dragon = await api.dragons.getById(dragonId);
      return dragon;
    } catch (error) {
      return null;
    }
  },

  // Update a dragon
  async updateDragon(dragonId: string, updates: Partial<Dragon>): Promise<void> {
    await api.dragons.update(dragonId, updates);
  },

  // Delete a dragon
  async deleteDragon(dragonId: string): Promise<void> {
    await api.dragons.delete(dragonId);
  },

  // Get dragons by species for a server
  async getDragonsBySpecies(serverId: string, species: string): Promise<Dragon[]> {
    const dragons = await api.dragons.getAll(serverId);
    return dragons.filter((d: Dragon) => d.species === species);
  },

  // Get available breeding dragons (adults only)
  async getBreedingDragons(serverId: string, userId: string): Promise<Dragon[]> {
    const dragons = await api.dragons.getAll(serverId);
    return dragons.filter((d: Dragon) => d.isAdult && d.ownerId === userId);
  },
};