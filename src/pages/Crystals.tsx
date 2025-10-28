import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Gem } from 'lucide-react';
import { useCrystals } from '@/hooks/useCrystals';
import { useServer } from '@/contexts/ServerContext';
import { useAuth } from '@/contexts/AuthContext';
import { Crystal, CrystalColor, CRYSTAL_COLORS } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { CrystalForm } from '@/components/crystals/CrystalForm';
import { CrystalCard } from '@/components/crystals/CrystalCard';
import { CrystalCardSkeleton } from '@/components/ui/Skeleton';

export function Crystals() {
  const { user } = useAuth();
  const { selectedServer } = useServer();
  const { crystals, loading, reportCrystal, updateCrystalStatus } = useCrystals(true);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [filterColor, setFilterColor] = useState<CrystalColor | 'all'>('all');

  const activeCrystals = crystals.filter(c => c.status === 'active');
  const filteredCrystals = filterColor === 'all'
    ? activeCrystals
    : activeCrystals.filter(c => c.color === filterColor);

  const handleReportCrystal = useCallback(async (data: Omit<Crystal, 'id' | 'reportedAt'>) => {
    await reportCrystal(data);
  }, [reportCrystal]);

  const handleMarkCollected = useCallback(async (crystalId: string) => {
    await updateCrystalStatus(crystalId, 'collected');
  }, [updateCrystalStatus]);

  const handleMarkExpired = useCallback(async (crystalId: string) => {
    await updateCrystalStatus(crystalId, 'expired');
  }, [updateCrystalStatus]);

  const handleTimeExpired = useCallback(async (crystalId: string) => {
    // Automatically mark as expired when timer hits 0
    await updateCrystalStatus(crystalId, 'expired');
  }, [updateCrystalStatus]);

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
              <h1 className="text-4xl font-bold mb-2">Crystal Tracker</h1>
              <p className="text-muted-foreground">
                Real-time crystal spawns on {selectedServer.name}
              </p>
            </div>
            <Button size="lg" onClick={() => setShowReportDialog(true)}>
              <Plus className="mr-2 h-5 w-5" />
              Report Crystal
            </Button>
          </div>

          {/* Color Filter */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={filterColor === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterColor('all')}
                >
                  All Colors
                </Button>
                {Object.entries(CRYSTAL_COLORS).map(([color, hex]) => (
                  <Button
                    key={color}
                    variant={filterColor === color ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilterColor(color as CrystalColor)}
                    className="gap-2"
                  >
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: hex }}
                    />
                    <span className="capitalize">{color}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Crystals List */}
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <CrystalCardSkeleton key={i} />
              ))}
            </div>
          ) : filteredCrystals.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Gem className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  No active crystals reported yet
                </p>
                <Button onClick={() => setShowReportDialog(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Report First Crystal
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCrystals.map((crystal) => (
                <CrystalCard
                  key={crystal.id}
                  crystal={crystal}
                  onMarkCollected={handleMarkCollected}
                  onMarkExpired={handleMarkExpired}
                  onTimeExpired={handleTimeExpired}
                />
              ))}
            </div>
          )}
        </motion.div>

        {/* Report Crystal Dialog */}
        {user && selectedServer && (
          <CrystalForm
            serverId={selectedServer.id}
            reportedBy={user.uid}
            onSubmit={handleReportCrystal}
            onClose={() => setShowReportDialog(false)}
            open={showReportDialog}
          />
        )}
      </div>
    </div>
  );
}