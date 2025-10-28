import { motion } from 'framer-motion';
import { Egg, Edit, Trash2, Clock } from 'lucide-react';
import { Nest, DRAGON_SPECIES } from '@/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatDistanceToNow } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface NestCardProps {
  nest: Nest;
  onEdit?: (nest: Nest) => void;
  onDelete?: (nestId: string) => void;
}

export function NestCard({ nest, onEdit, onDelete }: NestCardProps) {
  const speciesConfig = DRAGON_SPECIES[nest.species];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500';
      case 'hatched':
        return 'bg-blue-500';
      case 'abandoned':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.02 }}
    >
      <Card className={cn(
        'overflow-hidden border-2 transition-all',
        `hover:border-${speciesConfig.color}-500/50`
      )}>
        <div className={cn(
          'h-2',
          `bg-gradient-to-r ${speciesConfig.gradient}`
        )} />
        
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-xl mb-2 flex items-center gap-2">
                <Egg className={`h-5 w-5 text-${speciesConfig.color}-500`} />
                {nest.species} Nest
              </CardTitle>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">{nest.eggCount} eggs</Badge>
                <Badge 
                  variant={nest.status === 'active' ? 'default' : 'secondary'}
                  className={cn(getStatusColor(nest.status), 'text-white')}
                >
                  {nest.status}
                </Badge>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="space-y-3">
            <div className="text-sm">
              <p className="text-muted-foreground mb-1">Created:</p>
              <p className="font-medium flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDistanceToNow(nest.createdAt)}
              </p>
            </div>

            {nest.hatchTime && (
              <div className="text-sm">
                <p className="text-muted-foreground mb-1">Hatch Time:</p>
                <p className="font-medium">
                  {formatDistanceToNow(nest.hatchTime)}
                </p>
              </div>
            )}

            {nest.notes && (
              <div className="text-sm">
                <p className="text-muted-foreground mb-1">Notes:</p>
                <p className="text-sm bg-card/50 p-2 rounded border border-border">
                  {nest.notes}
                </p>
              </div>
            )}

            {(onEdit || onDelete) && (
              <div className="flex gap-2 pt-2 border-t border-border">
                {onEdit && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(nest)}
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
                    onClick={() => onDelete(nest.id)}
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