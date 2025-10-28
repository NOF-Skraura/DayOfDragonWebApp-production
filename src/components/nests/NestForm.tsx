import { useState, useEffect } from 'react';
import { Nest, DragonSpecies, DRAGON_SPECIES } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { useDragons } from '@/hooks/useDragons';

interface NestFormProps {
  nest?: Nest;
  serverId: string;
  onSubmit: (data: Partial<Nest>) => Promise<void>;
  onClose: () => void;
  open: boolean;
}

const SKIN_TYPES = [
  'Pure',
  'Ultra Pure',
  'Dom',
  'Recessive Genes',
  'Hybrid',
  'Custom'
];

export function NestForm({ nest, serverId, onSubmit, onClose, open }: NestFormProps) {
  const { dragons } = useDragons();
  const [mode, setMode] = useState<'manual' | 'automatic'>('automatic');
  const [species, setSpecies] = useState<DragonSpecies>(nest?.species || 'Inferno Ravager');
  const [fatherId, setFatherId] = useState(nest?.fatherId || '');
  const [motherId, setMotherId] = useState(nest?.motherId || '');
  const [fatherSearch, setFatherSearch] = useState('');
  const [motherSearch, setMotherSearch] = useState('');
  const [fatherSkin, setFatherSkin] = useState('Pure');
  const [motherSkin, setMotherSkin] = useState('Pure');
  const [eggCount, setEggCount] = useState(nest?.eggCount || 1);
  const [notes, setNotes] = useState(nest?.notes || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Filter dragons by gender, species, and search term
  const maleDragons = dragons.filter(d => 
    d.gender === 'male' && 
    d.species === species &&
    (fatherSearch === '' || d.name?.toLowerCase().includes(fatherSearch.toLowerCase()))
  );
  const femaleDragons = dragons.filter(d => 
    d.gender === 'female' && 
    d.species === species &&
    (motherSearch === '' || d.name?.toLowerCase().includes(motherSearch.toLowerCase()))
  );

  useEffect(() => {
    if (nest) {
      setMode('automatic');
      setSpecies(nest.species);
      setFatherId(nest.fatherId);
      setMotherId(nest.motherId);
      setEggCount(nest.eggCount);
      setNotes(nest.notes || '');
    } else {
      // Reset form when opening for new nest
      setMode('automatic');
      setSpecies('Inferno Ravager');
      setFatherId('');
      setMotherId('');
      setFatherSearch('');
      setMotherSearch('');
      setFatherSkin('Pure');
      setMotherSkin('Pure');
      setEggCount(1);
      setNotes('');
    }
    setError('');
  }, [nest, open]);

  // Reset parent selection when species changes
  useEffect(() => {
    if (!nest) {
      setFatherId('');
      setMotherId('');
    }
  }, [species, nest]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'automatic') {
      if (!fatherId) {
        setError('Please select a father dragon');
        return;
      }

      if (!motherId) {
        setError('Please select a mother dragon');
        return;
      }

      if (fatherId === motherId) {
        setError('Father and mother must be different dragons');
        return;
      }
    }

    if (eggCount < 1 || eggCount > 10) {
      setError('Egg count must be between 1 and 10');
      return;
    }

    setLoading(true);
    try {
      const notesText = mode === 'manual' 
        ? `Manual Nest - Father Skin: ${fatherSkin}, Mother Skin: ${motherSkin}\n${notes}`.trim()
        : notes.trim();

      await onSubmit({
        species,
        fatherId: mode === 'automatic' ? fatherId : 'manual',
        motherId: mode === 'automatic' ? motherId : 'manual',
        eggCount,
        status: 'active',
        notes: notesText || undefined,
        serverId,
      });
      onClose();
    } catch (err) {
      console.error('Error submitting nest:', err);
      setError('Failed to save nest. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{nest ? 'Edit Nest' : 'Create New Nest'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Mode Toggle */}
          {!nest && (
            <div>
              <label className="block text-sm font-medium mb-2">Creation Mode</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMode('automatic')}
                  className={`flex-1 py-2 px-3 rounded border transition-colors ${
                    mode === 'automatic'
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background border-input hover:border-primary'
                  }`}
                >
                  Automatic
                </button>
                <button
                  type="button"
                  onClick={() => setMode('manual')}
                  className={`flex-1 py-2 px-3 rounded border transition-colors ${
                    mode === 'manual'
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background border-input hover:border-primary'
                  }`}
                >
                  Manual
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {mode === 'automatic' 
                  ? 'Select from your existing dragons' 
                  : 'Specify dragon skins manually'}
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">
              Species <span className="text-red-500">*</span>
            </label>
            <select
              value={species}
              onChange={(e) => setSpecies(e.target.value as DragonSpecies)}
              className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              disabled={!!nest}
            >
              {Object.keys(DRAGON_SPECIES).map((sp) => (
                <option key={sp} value={sp}>
                  {sp}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground mt-1">
              {DRAGON_SPECIES[species].description}
            </p>
          </div>

          {mode === 'automatic' ? (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Father <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="Search father dragon..."
                  value={fatherSearch}
                  onChange={(e) => setFatherSearch(e.target.value)}
                  className="mb-2"
                />
                <select
                  value={fatherId}
                  onChange={(e) => setFatherId(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  required
                >
                  <option value="">Select a male dragon</option>
                  {maleDragons.map((dragon) => (
                    <option key={dragon.id} value={dragon.id}>
                      {dragon.name} {dragon.isAdult ? '(Adult)' : '(Baby)'}
                    </option>
                  ))}
                </select>
                {maleDragons.length === 0 && (
                  <p className="text-xs text-amber-600 mt-1">
                    {fatherSearch 
                      ? 'No matching male dragons found' 
                      : `No male ${species} dragons available. Create one first!`}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Mother <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="Search mother dragon..."
                  value={motherSearch}
                  onChange={(e) => setMotherSearch(e.target.value)}
                  className="mb-2"
                />
                <select
                  value={motherId}
                  onChange={(e) => setMotherId(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  required
                >
                  <option value="">Select a female dragon</option>
                  {femaleDragons.map((dragon) => (
                    <option key={dragon.id} value={dragon.id}>
                      {dragon.name} {dragon.isAdult ? '(Adult)' : '(Baby)'}
                    </option>
                  ))}
                </select>
                {femaleDragons.length === 0 && (
                  <p className="text-xs text-amber-600 mt-1">
                    {motherSearch 
                      ? 'No matching female dragons found' 
                      : `No female ${species} dragons available. Create one first!`}
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Father Skin <span className="text-red-500">*</span>
                </label>
                <select
                  value={fatherSkin}
                  onChange={(e) => setFatherSkin(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {SKIN_TYPES.map((skin) => (
                    <option key={skin} value={skin}>
                      {skin}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground mt-1">
                  Specify the father dragon's skin/genes type
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Mother Skin <span className="text-red-500">*</span>
                </label>
                <select
                  value={motherSkin}
                  onChange={(e) => setMotherSkin(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {SKIN_TYPES.map((skin) => (
                    <option key={skin} value={skin}>
                      {skin}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground mt-1">
                  Specify the mother dragon's skin/genes type
                </p>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">
              Number of Eggs <span className="text-red-500">*</span>
            </label>
            <Input
              type="number"
              value={eggCount}
              onChange={(e) => setEggCount(parseInt(e.target.value) || 1)}
              min={1}
              max={10}
              required
            />
            <p className="text-xs text-muted-foreground mt-1">
              Enter the number of eggs in this nest (1-10)
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this nest (breeding goals, expected hatch time, etc.)"
              className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring min-h-[100px] resize-y"
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {notes.length}/500 characters
            </p>
          </div>

          <div className="flex gap-2 justify-end pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading || !fatherId || !motherId || maleDragons.length === 0 || femaleDragons.length === 0}
            >
              {loading ? 'Saving...' : nest ? 'Update Nest' : 'Create Nest'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}