import { useFeatureToggle } from '@/contexts/FeatureToggleContext';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

export function Admin() {
  const { user } = useAuth();
  const { features, toggleFeature, isAdmin, adminLogs, loading, error } = useFeatureToggle();
  const [togglingFeature, setTogglingFeature] = useState<string | null>(null);
  const navigate = useNavigate();

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <div className="flex flex-col items-center space-y-4 p-6">
            <AlertCircle className="h-12 w-12 text-red-500" />
            <h1 className="text-2xl font-bold text-center">Access Denied</h1>
            <p className="text-center text-gray-600 dark:text-gray-400">
              You don't have admin privileges to access this page.
            </p>
            <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
          </div>
        </Card>
      </div>
    );
  }

  const handleToggle = async (featureName: string) => {
    try {
      setTogglingFeature(featureName);
      await toggleFeature(featureName);
      toast.success(`${featureName} ${features[featureName] ? 'disabled' : 'enabled'}`);
    } catch (err) {
      toast.error(`Failed to toggle ${featureName}`);
    } finally {
      setTogglingFeature(null);
    }
  };

  const featureNames = ['Dashboard', 'Dragons', 'Crystals', 'Notifications', 'Clan', 'Nests'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 pt-20">
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-foreground">Admin Panel</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage feature toggles for all users
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-500">
              Logged in as: <span className="font-semibold">{user?.email}</span>
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <Card className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
              <div className="flex items-center space-x-3 p-4">
                <AlertCircle className="h-5 w-5 text-red-600" />
                <p className="text-red-600 dark:text-red-400">{error}</p>
              </div>
            </Card>
          )}

          {/* Feature Toggles */}
          <Card>
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-6 text-foreground">Feature Toggles</h2>
              
              <div className="space-y-3">
                {featureNames.map((featureName) => (
                  <div
                    key={featureName}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      {features[featureName] ? (
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      ) : (
                        <AlertCircle className="h-5 w-5 text-red-500" />
                      )}
                      <span className="font-medium text-foreground">{featureName}</span>
                    </div>
                    
                    <Button
                      onClick={() => handleToggle(featureName)}
                      disabled={togglingFeature === featureName || loading}
                      variant={features[featureName] ? 'default' : 'outline'}
                      size="sm"
                    >
                      {togglingFeature === featureName ? (
                        <span className="flex items-center space-x-2">
                          <div className="animate-spin rounded-full h-3 w-3 border-2 border-current border-t-transparent" />
                          <span>Toggling...</span>
                        </span>
                      ) : features[featureName] ? (
                        'Disable'
                      ) : (
                        'Enable'
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Admin Logs */}
          <Card>
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-6 text-foreground">Recent Actions</h2>
              
              {adminLogs.length === 0 ? (
                <p className="text-gray-600 dark:text-gray-400 text-center py-8">
                  No admin actions recorded yet
                </p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {adminLogs.map((log, idx) => (
                    <div
                      key={log.id || idx}
                      className="flex items-start justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-foreground">{log.feature_name}</span>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            log.new_value
                              ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100'
                              : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-100'
                          }`}>
                            {log.new_value ? 'Enabled' : 'Disabled'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          By <span className="font-medium">{log.admin_email}</span>
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-1 flex items-center space-x-1">
                          <Clock className="h-3 w-3" />
                          <span>{new Date(log.timestamp).toLocaleString()}</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default Admin;