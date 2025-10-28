import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Edit, Bell } from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';
import { useServer } from '@/contexts/ServerContext';
import { useAuth } from '@/contexts/AuthContext';
import { CustomNotification } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { NotificationForm } from '@/components/notifications/NotificationForm';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

export function Notifications() {
  const { user } = useAuth();
  const { selectedServer } = useServer();
  const { notifications, loading, createNotification, updateNotification, deleteNotification, toggleNotification } = useNotifications();
  const [showForm, setShowForm] = useState(false);
  const [editingNotification, setEditingNotification] = useState<CustomNotification | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleCreate = async (data: Omit<CustomNotification, 'id' | 'createdAt' | 'updatedAt'>) => {
    await createNotification(data);
    setShowForm(false);
  };

  const handleUpdate = async (data: Omit<CustomNotification, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!editingNotification) return;
    await updateNotification(editingNotification.id, data);
    setEditingNotification(null);
  };

  const handleDelete = async (notificationId: string) => {
    await deleteNotification(notificationId);
    setDeleteConfirm(null);
  };

  const handleToggle = async (notificationId: string, currentEnabled: boolean) => {
    await toggleNotification(notificationId, !currentEnabled);
  };

  if (!selectedServer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-muted-foreground">Please select a server first</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2">Custom Notifications</h1>
              <p className="text-muted-foreground">
                Set up alerts for crystals, nests, and more on {selectedServer.name}
              </p>
            </div>
            <Button size="lg" onClick={() => setShowForm(true)}>
              <Plus className="mr-2 h-5 w-5" />
              Create Notification
            </Button>
          </div>

          {/* Notifications List */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
              <p className="text-muted-foreground">Loading notifications...</p>
            </div>
          ) : notifications.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Bell className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">No Notifications Yet</h2>
                <p className="text-muted-foreground mb-6">
                  Create custom notifications to get alerted about crystals, nests, and more
                </p>
                <Button onClick={() => setShowForm(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Your First Notification
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {notifications.map((notification) => (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className={`${!notification.enabled ? 'opacity-60' : ''}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <CardTitle className="text-xl">{notification.name}</CardTitle>
                            <Badge variant={notification.enabled ? 'default' : 'outline'}>
                              {notification.enabled ? 'Active' : 'Disabled'}
                            </Badge>
                            <Badge variant="secondary" className="capitalize">
                              {notification.type}
                            </Badge>
                          </div>
                          <NotificationConditionDisplay notification={notification} />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleToggle(notification.id, notification.enabled)}
                            className={`px-3 py-1 rounded text-sm transition-colors ${
                              notification.enabled
                                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {notification.enabled ? 'Disable' : 'Enable'}
                          </button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingNotification(notification)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => setDeleteConfirm(notification.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Forms */}
        {user && selectedServer && (
          <>
            <NotificationForm
              open={showForm}
              notification={null}
              serverId={selectedServer.id}
              userId={user.id}
              onSubmit={handleCreate}
              onClose={() => setShowForm(false)}
            />

            {editingNotification && (
              <NotificationForm
                open={!!editingNotification}
                notification={editingNotification}
                serverId={selectedServer.id}
                userId={user.id}
                onSubmit={handleUpdate}
                onClose={() => setEditingNotification(null)}
              />
            )}
          </>
        )}

        {/* Delete Confirmation */}
        <ConfirmDialog
          isOpen={!!deleteConfirm}
          title="Delete Notification"
          message="Are you sure you want to delete this notification? This action cannot be undone."
          confirmLabel="Delete"
          variant="danger"
          onConfirm={() => deleteConfirm && handleDelete(deleteConfirm)}
          onCancel={() => setDeleteConfirm(null)}
        />
      </div>
    </div>
  );
}

function NotificationConditionDisplay({ notification }: { notification: CustomNotification }) {
  if (notification.type === 'crystal') {
    const condition = notification.condition as any;
    return (
      <p className="text-sm text-muted-foreground">
        Alert for colors: {condition.colors?.join(', ') || 'None'}
      </p>
    );
  }

  const condition = notification.condition as any;
  return (
    <p className="text-sm text-muted-foreground">
      Alert for nests {condition.species ? `(${condition.species.join(', ')})` : '(all species)'}
      {condition.purity ? ` - ${condition.purity}` : ''}
      {condition.stats ? ` - Stats: ${condition.stats.join(', ')}` : ''}
    </p>
  );
}