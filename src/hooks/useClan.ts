import { useState, useEffect } from 'react';
import { Clan } from '@/types';
import { clanService } from '@/services/clanService';
import { useAuth } from '@/contexts/AuthContext';
import { useServer } from '@/contexts/ServerContext';
import { toast } from '@/lib/toast';

export function useClan() {
  const { user } = useAuth();
  const { selectedServer } = useServer();
  const [clan, setClan] = useState<Clan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !selectedServer) {
      setClan(null);
      setLoading(false);
      return;
    }

    loadClan();
  }, [user, selectedServer]);

  const loadClan = async () => {
    if (!user || !selectedServer) return;

    try {
      setLoading(true);
      setError(null);
      const data = await clanService.getUserClan(user.uid, selectedServer.id);
      setClan(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load clan');
      console.error('Error loading clan:', err);
    } finally {
      setLoading(false);
    }
  };

  const createClan = async (clanData: Omit<Clan, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setError(null);
      await clanService.createClan(clanData);
      toast.success('Clan created successfully!');
      await loadClan();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create clan';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  const updateClan = async (clanId: string, updates: Partial<Clan>) => {
    try {
      setError(null);
      await clanService.updateClan(clanId, updates);
      toast.success('Clan updated successfully!');
      await loadClan();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update clan';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  const addMember = async (clanId: string, userId: string) => {
    try {
      setError(null);
      await clanService.addMember(clanId, userId);
      toast.success('Member added successfully!');
      await loadClan();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add member';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  const removeMember = async (clanId: string, userId: string) => {
    try {
      setError(null);
      await clanService.removeMember(clanId, userId);
      toast.success('Member removed successfully!');
      await loadClan();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to remove member';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  const promoteToChieftain = async (clanId: string, userId: string) => {
    try {
      setError(null);
      await clanService.promoteToChieftain(clanId, userId);
      toast.success('Member promoted to Chieftain!');
      await loadClan();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to promote member';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  const demoteFromChieftain = async (clanId: string, userId: string) => {
    try {
      setError(null);
      await clanService.demoteFromChieftain(clanId, userId);
      toast.success('Member demoted from Chieftain!');
      await loadClan();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to demote member';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  const leaveClan = async () => {
    if (!clan || !user) return;

    try {
      setError(null);
      await clanService.removeMember(clan.id, user.uid);
      toast.success('You have left the clan!');
      await loadClan();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to leave clan';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  const deleteClan = async (clanId: string) => {
    try {
      setError(null);
      await clanService.deleteClan(clanId);
      toast.success('Clan deleted successfully!');
      await loadClan();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete clan';
      setError(message);
      toast.error(message);
      throw err;
    }
  };

  return {
    clan,
    loading,
    error,
    createClan,
    updateClan,
    addMember,
    removeMember,
    promoteToChieftain,
    demoteFromChieftain,
    leaveClan,
    deleteClan,
    refresh: loadClan,
  };
}