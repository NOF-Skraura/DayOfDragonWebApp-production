import { useState, useEffect } from 'react';
import { Dragon } from '@/types';
import { dragonService } from '@/services/dragonService';
import { useAuth } from '@/contexts/AuthContext';
import { useServer } from '@/contexts/ServerContext';
import { toast } from '@/lib/toast';

export function useDragons() {
  const { user } = useAuth();
  const { selectedServer } = useServer();
  const [dragons, setDragons] = useState<Dragon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !selectedServer) {
      setDragons([]);
      setLoading(false);
      return;
    }

    loadDragons();
  }, [user, selectedServer]);

  const loadDragons = async () => {
    if (!user || !selectedServer) return;

    try {
      setLoading(true);
      setError(null);
      const data = await dragonService.getDragonsByUserAndServer(user.uid, selectedServer.id);
      setDragons(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dragons');
      console.error('Error loading dragons:', err);
    } finally {
      setLoading(false);
    }
  };

  const createDragon = async (dragonData: Omit<Dragon, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setError(null);
      await dragonService.createDragon(dragonData);
      await loadDragons();
      toast.success('Dragon created successfully!');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create dragon';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  const updateDragon = async (dragonId: string, updates: Partial<Dragon>) => {
    try {
      setError(null);
      await dragonService.updateDragon(dragonId, updates);
      await loadDragons();
      toast.success('Dragon updated successfully!');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update dragon';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  const deleteDragon = async (dragonId: string) => {
    try {
      setError(null);
      await dragonService.deleteDragon(dragonId);
      await loadDragons();
      toast.success('Dragon deleted successfully!');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete dragon';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  return {
    dragons,
    loading,
    error,
    createDragon,
    updateDragon,
    deleteDragon,
    refresh: loadDragons,
  };
}