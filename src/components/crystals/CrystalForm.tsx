import { useState, useEffect } from 'react';
import { Crystal, CrystalColor, CRYSTAL_COLORS } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';

interface CrystalFormProps {
  serverId: string;
  reportedBy: string;
  onSubmit: (data: Omit<Crystal, 'id' | 'reportedAt'>) => Promise<void>;
  onClose: () => void;
  open: boolean;
}

export function CrystalForm({ serverId, reportedBy, onSubmit, onClose, open }: CrystalFormProps) {
  const [color, setColor] = useState<CrystalColor>('red');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) {
      // Reset form when closing
      setColor('red');
      setLocation('');
      setError('');
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!location.trim()) {
      setError('Location is required');
      return;
    }

    if (location.trim().length < 3) {
      setError('Location must be at least 3 characters');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        serverId,
        color,
        location: location.trim(),
        reportedBy,
        status: 'active',
      });
      onClose();
    } catch (err) {
      console.error('Error reporting crystal:', err);
      setError('Failed to report crystal. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Report Crystal Spawn</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">
              Crystal Color <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(Object.keys(CRYSTAL_COLORS) as CrystalColor[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`
                    p-3 rounded-lg border-2 transition-all
                    ${color === c ? 'border-primary ring-2 ring-primary/20' : 'border-border hover:border-primary/50'}
                  `}
                  style={{ backgroundColor: CRYSTAL_COLORS[c] }}
                >
                  <div className="w-full h-8 rounded flex items-center justify-center">
                    <span className={`text-xs font-medium ${c === 'white' || c === 'yellow' ? 'text-gray-800' : 'text-white'}`}>
                      {c.toUpperCase()}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Location <span className="text-red-500">*</span>
            </label>
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Near volcano, by the lake, coordinates X:123 Y:456"
              maxLength={200}
              required
            />
            <p className="text-xs text-muted-foreground mt-1">
              Provide a clear description of where the crystal spawned
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded text-sm">
            <p className="font-medium mb-1">💡 Tip</p>
            <p>Be as specific as possible with the location to help other players find the crystal!</p>
          </div>

          <div className="flex gap-2 justify-end pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !location.trim()}>
              {loading ? 'Reporting...' : 'Report Crystal'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}