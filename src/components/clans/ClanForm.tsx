import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/Textarea';
import { Clan, ClanVisibility } from '@/types';

interface ClanFormProps {
  clan?: Clan | null;
  serverId: string;
  userId: string;
  onSubmit: (data: Omit<Clan, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onClose: () => void;
}

export function ClanForm({ clan, serverId, userId, onSubmit, onClose }: ClanFormProps) {
  const [name, setName] = useState('');
  const [tag, setTag] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<ClanVisibility>('public');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditMode = !!clan;

  useEffect(() => {
    if (clan) {
      setName(clan.name);
      setTag(clan.tag || '');
      setDescription(clan.description || '');
      setVisibility(clan.visibility);
    } else {
      resetForm();
    }
  }, [clan]);

  const resetForm = () => {
    setName('');
    setTag('');
    setDescription('');
    setVisibility('public');
    setErrors({});
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Clan name is required';
    } else if (name.length < 3) {
      newErrors.name = 'Clan name must be at least 3 characters';
    } else if (name.length > 50) {
      newErrors.name = 'Clan name must be less than 50 characters';
    }

    if (tag && tag.length > 6) {
      newErrors.tag = 'Clan tag must be 6 characters or less';
    }

    if (description && description.length > 500) {
      newErrors.description = 'Description must be less than 500 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const clanData: Omit<Clan, 'id' | 'createdAt' | 'updatedAt'> = {
        serverId,
        name: name.trim(),
        tag: tag.trim() || undefined,
        description: description.trim() || undefined,
        chiefId: clan?.chiefId || userId,
        chieftainIds: clan?.chieftainIds || [],
        memberIds: clan?.memberIds || [],
        visibility,
        invites: clan?.invites || [],
      };

      await onSubmit(clanData);
      onClose();
    } catch (error) {
      console.error('Error submitting clan form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      resetForm();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-2xl font-bold">
            {isEditMode ? 'Edit Clan' : 'Create Clan'}
          </h2>
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Clan Name */}
          <div>
            <Label htmlFor="name">
              Clan Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter clan name"
              maxLength={50}
              disabled={isSubmitting}
              className={errors.name ? 'border-destructive' : ''}
            />
            <div className="flex justify-between mt-1">
              {errors.name ? (
                <p className="text-sm text-destructive">{errors.name}</p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  A unique name for your clan
                </p>
              )}
              <p className="text-sm text-muted-foreground">{name.length}/50</p>
            </div>
          </div>

          {/* Clan Tag */}
          <div>
            <Label htmlFor="tag">Clan Tag (Optional)</Label>
            <Input
              id="tag"
              value={tag}
              onChange={(e) => setTag(e.target.value.toUpperCase())}
              placeholder="e.g., DRAG"
              maxLength={6}
              disabled={isSubmitting}
              className={errors.tag ? 'border-destructive' : ''}
            />
            <div className="flex justify-between mt-1">
              {errors.tag ? (
                <p className="text-sm text-destructive">{errors.tag}</p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  A short tag to display next to your clan name
                </p>
              )}
              <p className="text-sm text-muted-foreground">{tag.length}/6</p>
            </div>
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
              placeholder="Tell others about your clan..."
              rows={4}
              maxLength={500}
              disabled={isSubmitting}
              className={errors.description ? 'border-destructive' : ''}
            />
            <div className="flex justify-between mt-1">
              {errors.description ? (
                <p className="text-sm text-destructive">{errors.description}</p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Describe your clan's goals and playstyle
                </p>
              )}
              <p className="text-sm text-muted-foreground">
                {description.length}/500
              </p>
            </div>
          </div>

          {/* Visibility */}
          <div>
            <Label>Visibility</Label>
            <div className="flex gap-4 mt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="visibility"
                  value="public"
                  checked={visibility === 'public'}
                  onChange={(e) => setVisibility(e.target.value as ClanVisibility)}
                  disabled={isSubmitting}
                  className="w-4 h-4 text-primary"
                />
                <div>
                  <p className="font-medium">Public</p>
                  <p className="text-sm text-muted-foreground">
                    Anyone can see and request to join
                  </p>
                </div>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="visibility"
                  value="private"
                  checked={visibility === 'private'}
                  onChange={(e) => setVisibility(e.target.value as ClanVisibility)}
                  disabled={isSubmitting}
                  className="w-4 h-4 text-primary"
                />
                <div>
                  <p className="font-medium">Private</p>
                  <p className="text-sm text-muted-foreground">
                    Only visible to invited members
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting
                ? 'Saving...'
                : isEditMode
                ? 'Update Clan'
                : 'Create Clan'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}