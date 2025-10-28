import { motion } from 'framer-motion';
import { Edit, Trash2, Heart } from 'lucide-react';
import { Dragon, DRAGON_SPECIES } from '@/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useTheme } from '@/hooks/useTheme';
import {
  getDragonIcon,
  getSpeciesIconColor,
  getSpeciesBadgeColor,
  getGenderBadgeColor,
  getGrowthBadgeColor,
  getSkinTopBarGradient,
  getSkinTextColor,
} from '@/lib/dragonUtils';

interface DragonCardProps {
  dragon: Dragon;
  onEdit?: (dragon: Dragon) => void;
  onDelete?: (dragonId: string) => void;
  showOwner?: boolean;
}

export function DragonCard({ dragon, onEdit, onDelete, showOwner = false }: DragonCardProps) {
  // Use theme hook to trigger re-render on theme change
  const { isDark } = useTheme();
  
  const IconComponent = getDragonIcon(dragon.species);
  const iconColor = getSpeciesIconColor(dragon.species);
  const speciesBadgeColor = getSpeciesBadgeColor(dragon.species);
  const genderBadgeColor = getGenderBadgeColor(dragon.gender);
  const growthBadgeColor = getGrowthBadgeColor();
  const skinTopBarGradient = getSkinTopBarGradient(dragon.skin);
  const skinTextColor = getSkinTextColor(dragon.skin);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.02 }}
    >
      <Card className="overflow-hidden border-2 transition-all border-border">
        <div className={`h-2 bg-gradient-to-r ${skinTopBarGradient}`} />
        
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-xl mb-3 flex items-center gap-2">
                <IconComponent className="h-5 w-5" style={{ color: iconColor }} />
                {dragon.name || 'Unnamed Dragon'}
              </CardTitle>
              {showOwner && dragon.ownerName && (
                <p className="text-sm text-muted-foreground mb-3">
                  Owner: <span className="font-medium text-foreground">{dragon.ownerName}</span>
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <span className={cn(
                  'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                  speciesBadgeColor.bg,
                  speciesBadgeColor.text,
                  speciesBadgeColor.border
                )}>
                  {dragon.species}
                </span>
                <span className={cn(
                  'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                  genderBadgeColor.bg,
                  genderBadgeColor.text,
                  genderBadgeColor.border
                )}>
                  {dragon.gender === 'male' ? 'Male' : 'Female'}
                </span>
                {dragon.isAdult && (
                  <span className={cn(
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                    growthBadgeColor.bg,
                    growthBadgeColor.text,
                    growthBadgeColor.border
                  )}>
                    Adult
                  </span>
                )}
              </div>
            </div>
            {dragon.isFavorite && (
              <Heart className="h-5 w-5 text-red-500 fill-red-500" />
            )}
          </div>
        </CardHeader>

        <CardContent>
          <div className="space-y-3">
            {/* Dragon Attributes */}
            <div className="grid grid-cols-2 gap-2 text-sm">
              {dragon.skin && (
                <div className="bg-card/50 p-2 rounded border border-border">
                  <p className="text-muted-foreground text-xs">Skin</p>
                  <p className="font-medium" style={{ color: skinTextColor }}>{dragon.skin}</p>
                </div>
              )}
              {dragon.isDominant && (
                <div className="bg-card/50 p-2 rounded border border-border">
                  <p className="text-muted-foreground text-xs">Dominant</p>
                  <p className="font-medium text-blue-400">✓ Dom</p>
                </div>
              )}
              {dragon.purity && dragon.purity !== 'none' && (
                <div className="bg-card/50 p-2 rounded border border-border">
                  <p className="text-muted-foreground text-xs">Purity</p>
                  <p className="font-medium text-purple-400">
                    {dragon.purity === 'ultra_pure' ? 'U.P.' : dragon.purity === 'pure' ? 'Pure' : '—'}
                  </p>
                </div>
              )}
              {dragon.stats && dragon.stats !== 'else' && (
                <div className="bg-card/50 p-2 rounded border border-border">
                  <p className="text-muted-foreground text-xs">Stats</p>
                  <p className="font-medium text-green-400">{dragon.stats}</p>
                </div>
              )}
            </div>

            {dragon.notes && (
              <div className="text-sm">
                <p className="text-muted-foreground mb-1">Notes:</p>
                <p className="text-sm bg-card/50 p-2 rounded border border-border">
                  {dragon.notes}
                </p>
              </div>
            )}

            {(onEdit || onDelete) && (
              <div className="flex gap-2 pt-2 border-t border-border">
                {onEdit && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(dragon)}
                    className="flex-1"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                )}
                {onDelete && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => onDelete(dragon.id)}
                    className="flex-1"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}