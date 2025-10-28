import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Egg } from 'lucide-react';
import { useNests } from '@/hooks/useNests';
import { useServer } from '@/contexts/ServerContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { NestForm } from '@/components/nests/NestForm';
import { NestCard } from '@/components/nests/NestCard';
import { NestCardSkeleton } from '@/components/ui/Skeleton';
import { Nest } from '@/types';

export function Nests() {
  const { selectedServer } = useServer();
  const { nests, loading, createNest, updateNest, deleteNest } = useNests(true);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'hatched'>('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingNest, setEditingNest] = useState<Nest | undefined>(undefined);

  const filteredNests = filterStatus === 'all'
    ? nests
    : nests.filter(n => n.status === filterStatus);

  const handleCreate = async (data: Partial<Nest>) => {
    await createNest(data as Omit<Nest, 'id' | 'createdAt' | 'updatedAt'>);
  };

  const handleUpdate = async (data: Partial<Nest>) => {
    if (editingNest) {
      await updateNest(editingNest.id, data);
    }
  };

  const handleDelete = async (nestId: string) => {
    if (window.confirm('Are you sure you want to delete this nest?')) {
      await deleteNest(nestId);
    }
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
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2">Nest Tracker</h1>
              <p className="text-muted-foreground">
                Track breeding pairs and eggs on {selectedServer.name}
              </p>
            </div>
            <Button size="lg" onClick={() => setShowAddDialog(true)}>
              <Plus className="mr-2 h-5 w-5" />
              Create Nest
            </Button>
          </div>

          {/* Status Filter */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex gap-2">
                <Button
                  variant={filterStatus === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterStatus('all')}
                >
                  All Nests
                </Button>
                <Button
                  variant={filterStatus === 'active' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterStatus('active')}
                >
                  Active
                </Button>
                <Button
                  variant={filterStatus === 'hatched' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterStatus('hatched')}
                >
                  Hatched
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Nests List */}
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <NestCardSkeleton key={i} />
              ))}
            </div>
          ) : filteredNests.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Egg className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  No nests found
                </p>
                <Button onClick={() => setShowAddDialog(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create First Nest
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredNests.map((nest) => (
                <NestCard
                  key={nest.id}
                  nest={nest}
                  onEdit={setEditingNest}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </motion.div>

        {/* Add Nest Dialog */}
        <NestForm
          serverId={selectedServer.id}
          onSubmit={handleCreate}
          onClose={() => setShowAddDialog(false)}
          open={showAddDialog}
        />

        {/* Edit Nest Dialog */}
        <NestForm
          nest={editingNest}
          serverId={selectedServer.id}
          onSubmit={handleUpdate}
          onClose={() => setEditingNest(undefined)}
          open={!!editingNest}
        />
      </div>
    </div>
  );
}