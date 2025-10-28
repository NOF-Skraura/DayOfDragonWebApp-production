import { useState, useEffect } from 'react';
import { Nest } from '@/types';
import { nestService } from '@/services/nestService';
import { useServer } from '@/contexts/ServerContext';
import { toast } from '@/lib/toast';

export function useNests(subscribeToUpdates = false) {
  const { selectedServer } = useServer();
  const [nests, setNests] = useState<Nest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedServer) {
      setNests([]);
      setLoading(false);
      return;
    }

    if (subscribeToUpdates) {
      // Real-time subscription
      const unsubscribe = nestService.subscribeToNests(selectedServer.id, (data) => {
        setNests(data);
        setLoading(false);
      });

      return () => unsubscribe();
    } else {
      // One-time fetch
      loadNests();
    }
  }, [selectedServer, subscribeToUpdates]);

  const loadNests = async () => {
    if (!selectedServer) return;

    try {
      setLoading(true);
      setError(null);
      const data = await nestService.getNestsByServer(selectedServer.id);
      setNests(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load nests');
      console.error('Error loading nests:', err);
    } finally {
      setLoading(false);
    }
  };

  const createNest = async (nestData: Omit<Nest, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setError(null);
      await nestService.createNest(nestData);
      toast.success('Nest created successfully!');
      if (!subscribeToUpdates) {
        await loadNests();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create nest';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  const updateNest = async (nestId: string, updates: Partial<Nest>) => {
    try {
      setError(null);
      await nestService.updateNest(nestId, updates);
      toast.success('Nest updated successfully!');
      if (!subscribeToUpdates) {
        await loadNests();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update nest';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  const deleteNest = async (nestId: string) => {
    try {
      setError(null);
      await nestService.deleteNest(nestId);
      toast.success('Nest deleted successfully!');
      if (!subscribeToUpdates) {
        await loadNests();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete nest';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  return {
    nests,
    loading,
    error,
    createNest,
    updateNest,
    deleteNest,
    refresh: loadNests,
  };
}