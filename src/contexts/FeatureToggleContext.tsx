import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '@/lib/api';

export interface FeatureToggle {
  featureName: string;
  enabled: boolean;
}

export interface AdminLog {
  id: string;
  admin_id: string;
  admin_email: string;
  action: string;
  feature_name: string;
  old_value: boolean;
  new_value: boolean;
  timestamp: number;
}

interface FeatureToggleContextType {
  features: Record<string, boolean>;
  loading: boolean;
  error: string | null;
  isAdmin: boolean;
  adminLogs: AdminLog[];
  refreshFeatures: () => Promise<void>;
  toggleFeature: (featureName: string) => Promise<void>;
}

const FeatureToggleContext = createContext<FeatureToggleContextType | undefined>(undefined);

const FEATURE_NAMES = ['Dashboard', 'Dragons', 'Crystals', 'Notifications', 'Clan', 'Nests'] as const;

export function FeatureToggleProvider({ children }: { children: ReactNode }) {
  const [features, setFeatures] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminLogs, setAdminLogs] = useState<AdminLog[]>([]);

  const loadFeatures = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.admin.getFeatures();
      
      // Build features map - backend returns 'name' property
      const featuresMap: Record<string, boolean> = {};
      data.features.forEach((feature: any) => {
        const featureName = feature.name || feature.featureName;
        featuresMap[featureName] = feature.enabled;
      });
      
      setFeatures(featuresMap);
      setIsAdmin(data.isAdmin);
      
      // Load admin logs if admin
      if (data.isAdmin) {
        try {
          const logs = await api.admin.getLogs();
          // Map response logs to AdminLog interface
          const mappedLogs = (logs.logs || []).map((log: any) => ({
            id: log.id,
            admin_id: log.admin_id || '',
            admin_email: log.adminEmail || '',
            action: log.action,
            feature_name: log.featureName,
            old_value: log.oldValue === 'enabled',
            new_value: log.newValue === 'enabled',
            timestamp: log.timestamp,
          }));
          setAdminLogs(mappedLogs);
        } catch (err) {
          console.error('Failed to load admin logs:', err);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load features');
      console.error('Failed to load features:', err);
      
      // Initialize with all features enabled as fallback
      const fallback: Record<string, boolean> = {};
      FEATURE_NAMES.forEach(name => {
        fallback[name] = true;
      });
      setFeatures(fallback);
    } finally {
      setLoading(false);
    }
  };

  // Load features on mount
  useEffect(() => {
    loadFeatures();
  }, []);

  const refreshFeatures = async () => {
    await loadFeatures();
  };

  const toggleFeature = async (featureName: string) => {
    if (!isAdmin) {
      throw new Error('Only admins can toggle features');
    }

    try {
      setLoading(true);
      await api.admin.toggleFeature(featureName);
      
      // Update local state optimistically
      setFeatures(prev => ({
        ...prev,
        [featureName]: !prev[featureName],
      }));
      
      // Reload to get updated logs
      await loadFeatures();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to toggle feature');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <FeatureToggleContext.Provider
      value={{
        features,
        loading,
        error,
        isAdmin,
        adminLogs,
        refreshFeatures,
        toggleFeature,
      }}
    >
      {children}
    </FeatureToggleContext.Provider>
  );
}

export function useFeatureToggle() {
  const context = useContext(FeatureToggleContext);
  if (context === undefined) {
    throw new Error('useFeatureToggle must be used within a FeatureToggleProvider');
  }
  return context;
}

// Hook to check if a specific feature is enabled
export function useFeatureEnabled(featureName: string): boolean {
  const { features } = useFeatureToggle();
  return features[featureName] !== false; // Default to true if not found
}