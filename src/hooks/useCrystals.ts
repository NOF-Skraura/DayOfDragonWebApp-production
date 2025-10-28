import { useState, useEffect } from 'react';
import { Crystal } from '@/types';
import { crystalService } from '@/services/crystalService';
import { useServer } from '@/contexts/ServerContext';
import { toast } from '@/lib/toast';

export function useCrystals(subscribeToUpdates = true) {
  const { selectedServer } = useServer();
  const [crystals, setCrystals] = useState<Crystal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Auto-delete crystals after 10 minutes (from database)
  useEffect(() => {
    const interval = setInterval(async () => {
      setCrystals(prevCrystals => {
        const now = new Date().getTime();
        const maxTime = 10 * 60 * 1000; // 10 minutes in milliseconds
        const toDelete: string[] = [];

        prevCrystals.forEach(crystal => {
          if (crystal.status === 'active') {
            const reportedTime = new Date(crystal.reportedAt).getTime();
            const elapsed = now - reportedTime;

            if (elapsed > maxTime) {
              toDelete.push(crystal.id);
            }
          }
        });

        // Delete expired crystals from database
        toDelete.forEach(id => {
          crystalService.deleteCrystal(id).catch(err => {
            console.error('Error auto-deleting expired crystal:', err);
          });
        });

        // Remove from UI
        return prevCrystals.filter(c => !toDelete.includes(c.id));
      });
    }, 1000); // Check every 1 second for accurate deletion

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!selectedServer) {
      setCrystals([]);
      setLoading(false);
      return;
    }

    if (subscribeToUpdates) {
      // Real-time subscription
      const unsubscribe = crystalService.subscribeToCrystals(selectedServer.id, (data) => {
        setCrystals(data);
        setLoading(false);
      });

      return () => unsubscribe();
    } else {
      // One-time fetch
      loadCrystals();
    }
  }, [selectedServer, subscribeToUpdates]);

  const loadCrystals = async () => {
    if (!selectedServer) return;

    try {
      setLoading(true);
      setError(null);
      const data = await crystalService.getRecentCrystals(selectedServer.id);
      setCrystals(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load crystals');
      console.error('Error loading crystals:', err);
    } finally {
      setLoading(false);
    }
  };

  const reportCrystal = async (crystalData: Omit<Crystal, 'id' | 'reportedAt'>) => {
    try {
      setError(null);
      await crystalService.reportCrystal(crystalData);
      toast.success('Crystal reported successfully!');
      if (!subscribeToUpdates) {
        await loadCrystals();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to report crystal';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  const updateCrystalStatus = async (
    crystalId: string,
    status: 'collected' | 'expired'
  ) => {
    try {
      setError(null);
      // Delete the crystal from database and UI when marked as collected or expired
      await crystalService.deleteCrystal(crystalId);
      setCrystals(prevCrystals => prevCrystals.filter(c => c.id !== crystalId));
      toast.success(`Crystal marked as ${status}!`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update crystal';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  const deleteCrystal = async (crystalId: string) => {
    try {
      setError(null);
      await crystalService.deleteCrystal(crystalId);
      toast.success('Crystal deleted successfully!');
      if (!subscribeToUpdates) {
        await loadCrystals();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete crystal';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  return {
    crystals,
    loading,
    error,
    reportCrystal,
    updateCrystalStatus,
    deleteCrystal,
    refresh: loadCrystals,
  };
}