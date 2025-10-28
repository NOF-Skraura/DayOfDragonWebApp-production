import { useState, useEffect } from 'react';
import { Dragon, DragonSpecies, DragonGender, DragonPurity, DragonStats, DRAGON_SPECIES } from '@/types';
import { Button } from '@/components/ui/Button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';

interface DragonFormProps {
  dragon?: Dragon;
  serverId: string;
  onSubmit: (data: Partial<Dragon>) => Promise<void>;
  onClose: () => void;
  open: boolean;
}

export function DragonForm({ dragon, serverId, onSubmit, onClose, open }: DragonFormProps) {
  const [name, setName] = useState(dragon?.name || '');
  const [species, setSpecies] = useState<DragonSpecies>(dragon?.species || 'Inferno Ravager');
  const [gender, setGender] = useState<DragonGender>(dragon?.gender || 'male');
  const [skin, setSkin] = useState(dragon?.skin || '');
  const [isDominant, setIsDominant] = useState(dragon?.isDominant || false);
  const [purity, setPurity] = useState<DragonPurity>(dragon?.purity || 'none');
  const [stats, setStats] = useState<DragonStats>(dragon?.stats || 'else');
  const [isAdult, setIsAdult] = useState(dragon?.isAdult || false);
  const [isFavorite, setIsFavorite] = useState(dragon?.isFavorite || false);
  const [notes, setNotes] = useState(dragon?.notes || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (dragon) {
      setName(dragon.name || '');
      setSpecies(dragon.species);
      setGender(dragon.gender);
      setSkin(dragon.skin || '');
      setIsDominant(dragon.isDominant ?? false);
      setPurity(dragon.purity || 'none');
      setStats(dragon.stats || 'else');
      setIsAdult(dragon.isAdult);
      setIsFavorite(dragon.isFavorite ?? false);
      setNotes(dragon.notes || '');
    } else {
      // Reset form when opening for new dragon
      setName('');
      setSpecies('Inferno Ravager');
      setGender('male');
      setSkin('');
      setIsDominant(false);
      setPurity('none');
      setStats('else');
      setIsAdult(false);
      setIsFavorite(false);
      setNotes('');
    }
    setError('');
  }, [dragon, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!skin.trim()) {
      setError('Dragon skin is required');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        name: name.trim() || undefined,
        species,
        gender,
        skin: skin.trim(),
        isDominant,
        purity: purity !== 'none' ? purity : undefined,
        stats: stats !== 'else' ? stats : undefined,
        isAdult,
        isFavorite,
        notes: notes.trim() || undefined,
        serverId,
      });
      onClose();
    } catch (err) {
      console.error('Error submitting dragon:', err);
      setError('Failed to save dragon. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const availableSkins = DRAGON_SPECIES[species]?.commonSkins || [];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{dragon ? 'Edit Dragon' : 'Add Your First Dragon'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Dragon Name */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Dragon Name (Optional)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Give your dragon a name..."
              className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              maxLength={100}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {name.length}/100 characters
            </p>
          </div>

          {/* Row 1: Species & Gender */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Species <span className="text-red-500">*</span>
              </label>
              <select
                value={species}
                onChange={(e) => {
                  setSpecies(e.target.value as DragonSpecies);
                  setSkin(''); // Reset skin when species changes
                }}
                className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {Object.entries(DRAGON_SPECIES).map(([key, config]) => (
                  <option key={key} value={key} disabled={config.available === false}>
                    {config.name}
                    {config.available === false ? ' (Not available)' : ''}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground mt-1">
                {DRAGON_SPECIES[species].description}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Gender <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="radio"
                    value="male"
                    checked={gender === 'male'}
                    onChange={(e) => setGender(e.target.value as DragonGender)}
                    className="mr-2 cursor-pointer"
                  />
                  <span className="text-sm">Male ♂</span>
                </label>
                <label className="flex items-center cursor-pointer">
                  <input
                    type="radio"
                    value="female"
                    checked={gender === 'female'}
                    onChange={(e) => setGender(e.target.value as DragonGender)}
                    className="mr-2 cursor-pointer"
                  />
                  <span className="text-sm">Female ♀</span>
                </label>
              </div>
            </div>
          </div>

          {/* Row 2: Skin */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Skin <span className="text-red-500">*</span>
            </label>
            <select
              value={skin}
              onChange={(e) => setSkin(e.target.value)}
              className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              required
            >
              <option value="">Select a skin...</option>
              {availableSkins.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Row 3: Dominant Toggle & Purity */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Dominant (Dom)
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsDominant(!isDominant)}
                  className={`px-4 py-2 rounded-md font-medium transition-colors ${
                    isDominant
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  {isDominant ? 'ON' : 'OFF'}
                </button>
                <span className="text-xs text-muted-foreground">
                  {isDominant ? 'Dominant' : 'Not Dominant'}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Purity (Optional)
              </label>
              <select
                value={purity}
                onChange={(e) => setPurity(e.target.value as DragonPurity)}
                className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="none">None</option>
                <option value="pure">Pure</option>
                <option value="ultra_pure">Ultra-Pure (U.P.)</option>
              </select>
            </div>
          </div>

          {/* Row 4: Stats Selection */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Stats (Optional)
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['18A+', '18A', 'A++', 'else'] as const).map((statOption) => (
                <button
                  key={statOption}
                  type="button"
                  onClick={() => setStats(statOption)}
                  className={`px-3 py-2 rounded-md font-medium text-sm transition-colors ${
                    stats === statOption
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {statOption}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Select your dragon's stat grade (if known)
            </p>
          </div>

          {/* Row 5: Checkboxes */}
          <div className="flex gap-4 pt-2">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isAdult}
                onChange={(e) => setIsAdult(e.target.checked)}
                className="mr-2 cursor-pointer w-4 h-4"
              />
              <span className="text-sm">Adult Dragon</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isFavorite}
                onChange={(e) => setIsFavorite(e.target.checked)}
                className="mr-2 cursor-pointer w-4 h-4"
              />
              <span className="text-sm">⭐ Favorite</span>
            </label>
          </div>

          {/* Row 6: Notes */}
          <div>
            <label className="block text-sm font-medium mb-1">Notes (Optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this dragon (breeding info, location found, etc.)"
              className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring min-h-[80px] resize-y"
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {notes.length}/500 characters
            </p>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-2 justify-end pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !skin.trim()}>
              {loading ? 'Saving...' : dragon ? 'Update Dragon' : 'Create Dragon'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}