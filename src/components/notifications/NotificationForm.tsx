import { useState, useEffect } from 'react';
import { CustomNotification, NotificationType, CRYSTAL_COLORS, DRAGON_SPECIES, CrystalColor, DragonSpecies } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';

interface NotificationFormProps {
  open: boolean;
  notification: CustomNotification | null;
  serverId: string;
  userId: string;
  onSubmit: (data: Omit<CustomNotification, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onClose: () => void;
}

const STATS_OPTIONS = ['18A+', '1++', '2++', '3++', '4++', '5++', '6++', '18A', 'autre'];
const PURITY_OPTIONS = ['any', 'pure', 'ultra_pure'];

export function NotificationForm({ open, notification, serverId, userId, onSubmit, onClose }: NotificationFormProps) {
  const [notificationType, setNotificationType] = useState<NotificationType>('crystal');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Crystal notification state
  const [selectedColors, setSelectedColors] = useState<CrystalColor[]>([]);

  // Nest notification state
  const [selectedSpecies, setSelectedSpecies] = useState<DragonSpecies[]>([]);
  const [selectedPurity, setSelectedPurity] = useState<string>('any');
  const [selectedStats, setSelectedStats] = useState<string[]>([]);

  useEffect(() => {
    if (notification) {
      setName(notification.name);
      setNotificationType(notification.type);

      if (notification.type === 'crystal') {
        const condition = notification.condition as any;
        setSelectedColors(condition.colors || []);
      } else {
        const condition = notification.condition as any;
        setSelectedSpecies(condition.species || []);
        setSelectedPurity(condition.purity || 'any');
        setSelectedStats(condition.stats || []);
      }
    } else {
      setName('');
      setNotificationType('crystal');
      setSelectedColors([]);
      setSelectedSpecies([]);
      setSelectedPurity('any');
      setSelectedStats([]);
    }
    setError('');
  }, [notification, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter a notification name');
      return;
    }

    if (notificationType === 'crystal' && selectedColors.length === 0) {
      setError('Please select at least one crystal color');
      return;
    }

    setLoading(true);
    try {
      const condition = notificationType === 'crystal'
        ? { colors: selectedColors }
        : { species: selectedSpecies, purity: selectedPurity, stats: selectedStats };

      await onSubmit({
        userId,
        serverId,
        name: name.trim(),
        type: notificationType,
        enabled: true,
        condition,
      });
    } catch (err) {
      console.error('Error submitting notification:', err);
      setError('Failed to save notification');
    } finally {
      setLoading(false);
    }
  };

  const toggleColor = (color: CrystalColor) => {
    setSelectedColors(prev =>
      prev.includes(color)
        ? prev.filter(c => c !== color)
        : [...prev, color]
    );
  };

  const toggleSpecies = (species: DragonSpecies) => {
    setSelectedSpecies(prev =>
      prev.includes(species)
        ? prev.filter(s => s !== species)
        : [...prev, species]
    );
  };

  const toggleStat = (stat: string) => {
    setSelectedStats(prev =>
      prev.includes(stat)
        ? prev.filter(s => s !== stat)
        : [...prev, stat]
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {notification ? 'Edit Notification' : 'Create New Notification'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">
              Notification Name <span className="text-red-500">*</span>
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Red Crystals Alert"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Notification Type <span className="text-red-500">*</span>
            </label>
            {!notification && (
              <div className="flex gap-2 mb-4">
                <button
                  type="button"
                  onClick={() => setNotificationType('crystal')}
                  className={`flex-1 py-2 px-3 rounded border transition-colors ${
                    notificationType === 'crystal'
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background border-input'
                  }`}
                >
                  Crystal Alert
                </button>
                <button
                  type="button"
                  onClick={() => setNotificationType('nest')}
                  className={`flex-1 py-2 px-3 rounded border transition-colors ${
                    notificationType === 'nest'
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background border-input'
                  }`}
                >
                  Nest Alert
                </button>
              </div>
            )}
            {notification && (
              <p className="text-sm text-muted-foreground capitalize mb-4">
                Type: {notificationType}
              </p>
            )}
          </div>

          {notificationType === 'crystal' ? (
            <div>
              <label className="block text-sm font-medium mb-2">
                Crystal Colors <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(CRYSTAL_COLORS).map(([color, hex]) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => toggleColor(color as CrystalColor)}
                    className={`p-2 rounded border-2 transition-all capitalize text-sm ${
                      selectedColors.includes(color as CrystalColor)
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div
                      className="w-4 h-4 rounded-full mx-auto mb-1"
                      style={{ backgroundColor: hex }}
                    />
                    {color}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Species (Optional)
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                  {Object.keys(DRAGON_SPECIES).map((species) => (
                    <button
                      key={species}
                      type="button"
                      onClick={() => toggleSpecies(species as DragonSpecies)}
                      className={`p-2 rounded border transition-all text-sm text-left ${
                        selectedSpecies.includes(species as DragonSpecies)
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      {species}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Purity Filter
                </label>
                <select
                  value={selectedPurity}
                  onChange={(e) => setSelectedPurity(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                >
                  {PURITY_OPTIONS.map((purity) => (
                    <option key={purity} value={purity}>
                      {purity === 'any' ? 'Any Purity' : purity === 'pure' ? 'Pure' : 'Ultra Pure'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Stats Filter (Optional)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {STATS_OPTIONS.map((stat) => (
                    <button
                      key={stat}
                      type="button"
                      onClick={() => toggleStat(stat)}
                      className={`p-2 rounded border transition-all text-sm ${
                        selectedStats.includes(stat)
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      {stat}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div className="flex gap-2 justify-end pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : notification ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}