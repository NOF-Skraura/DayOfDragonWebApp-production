import { motion } from 'framer-motion';
import { Gem, MapPin, Clock, Check, X } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Crystal, CRYSTAL_COLORS } from '@/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatDistanceToNow } from '@/lib/utils';

interface CrystalCardProps {
  crystal: Crystal;
  onMarkCollected?: (crystalId: string) => void;
  onMarkExpired?: (crystalId: string) => void;
  onDelete?: (crystalId: string) => void;
  onTimeExpired?: (crystalId: string) => void;
}

export function CrystalCard({ crystal, onMarkCollected, onMarkExpired, onDelete, onTimeExpired }: CrystalCardProps) {
  const colorHex = CRYSTAL_COLORS[crystal.color];
  const isLightColor = crystal.color === 'white' || crystal.color === 'yellow';
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [progress, setProgress] = useState(100);
  const hasCalledExpiredRef = useRef(false);

  useEffect(() => {
    const updateTimer = () => {
      const reportedTime = new Date(crystal.reportedAt).getTime();
      const now = new Date().getTime();
      const elapsed = now - reportedTime;
      const maxTime = 10 * 60 * 1000; // 10 minutes in milliseconds
      const remaining = Math.max(0, maxTime - elapsed);
      const progressPercent = (remaining / maxTime) * 100;

      setTimeRemaining(remaining);
      setProgress(progressPercent);

      // Call onTimeExpired when timer hits 0 (only once)
      if (remaining <= 0 && !hasCalledExpiredRef.current && onTimeExpired) {
        hasCalledExpiredRef.current = true;
        onTimeExpired(crystal.id);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [crystal.reportedAt, crystal.id, onTimeExpired]);

  const getTimerColor = () => {
    if (progress > 50) return '#10b981'; // green
    if (progress > 25) return '#f59e0b'; // amber
    return '#ef4444'; // red
  };

  const formatTimeRemaining = (ms: number) => {
    const seconds = Math.floor((ms / 1000) % 60);
    const minutes = Math.floor((ms / 1000 / 60) % 60);
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.02 }}
    >
      <Card className="overflow-hidden border-2 transition-all hover:border-primary/50">
        <div 
          className="h-2"
          style={{ backgroundColor: colorHex }}
        />
        
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-xl mb-2 flex items-center gap-2">
                <Gem 
                  className="h-5 w-5" 
                  style={{ color: colorHex }}
                />
                <span style={{ color: colorHex }}>
                  {crystal.color.charAt(0).toUpperCase() + crystal.color.slice(1)} Crystal
                </span>
              </CardTitle>
              <Badge 
                variant="outline"
                style={{ 
                  backgroundColor: colorHex,
                  color: isLightColor ? '#1f2937' : 'white',
                  borderColor: colorHex
                }}
              >
                {crystal.status}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="space-y-3">
            <div className="text-sm">
              <p className="text-muted-foreground mb-1 flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                Location:
              </p>
              <p className="font-medium bg-card/50 p-2 rounded border border-border">
                {crystal.location}
              </p>
            </div>

            <div className="text-sm">
              <p className="text-muted-foreground mb-1 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Time Remaining:
              </p>
              <p className="font-medium mb-2">
                {formatTimeRemaining(timeRemaining)}
              </p>
              <div className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden border border-border">
                <motion.div
                  className="h-full rounded-full transition-colors"
                  style={{ 
                    width: `${progress}%`,
                    backgroundColor: getTimerColor()
                  }}
                  initial={{ width: '100%' }}
                  animate={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Reported: {formatDistanceToNow(crystal.reportedAt)}
              </p>
            </div>

            {crystal.status === 'active' && (onMarkCollected || onMarkExpired || onDelete) && (
              <div className="flex gap-2 pt-2 border-t border-border">
                {onMarkCollected && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onMarkCollected(crystal.id)}
                    className="flex-1 text-green-600 hover:text-green-700 hover:bg-green-50"
                  >
                    <Check className="h-4 w-4 mr-1" />
                    Collected
                  </Button>
                )}
                {onMarkExpired && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onMarkExpired(crystal.id)}
                    className="flex-1 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Expired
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