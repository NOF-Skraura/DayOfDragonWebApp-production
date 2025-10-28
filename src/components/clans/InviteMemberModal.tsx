import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Loader2, UserPlus, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { userService } from '@/services/userService';
import { useDebounce } from '@/hooks/useDebounce';
import { User } from '@/types';
import { toast } from '@/lib/toast';

interface InviteMemberModalProps {
  isOpen: boolean;
  currentMembers: string[];
  currentUserId: string;
  onInvite: (userId: string) => Promise<void>;
  onClose: () => void;
}

export function InviteMemberModal({
  isOpen,
  currentMembers,
  currentUserId,
  onInvite,
  onClose,
}: InviteMemberModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [isInviting, setIsInviting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const debouncedSearch = useDebounce(searchQuery, 500);

  // Perform search when query changes
  useEffect(() => {
    const performSearch = async () => {
      if (!debouncedSearch || debouncedSearch.trim().length === 0) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      setError(null);
      try {
        const results = await userService.searchUsers(debouncedSearch);
        // Filter out current user, current members, and duplicates
        const filteredResults = results.filter(
          (user) =>
            user.id !== currentUserId && !currentMembers.includes(user.id)
        );
        setSearchResults(filteredResults);
      } catch (err) {
        console.error('Search error:', err);
        setError('Failed to search users');
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    };

    performSearch();
  }, [debouncedSearch, currentMembers, currentUserId]);

  const handleInvite = async (userId: string) => {
    setIsInviting(true);
    setError(null);
    try {
      await onInvite(userId);
      toast.success('Member invited successfully!');
      setSearchQuery('');
      setSelectedUserId(null);
      setSearchResults([]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to invite member';
      setError(message);
      toast.error(message);
    } finally {
      setIsInviting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-card border border-border rounded-lg shadow-lg max-w-md w-full"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 className="text-lg font-semibold">Invite Member</h2>
            <button
              onClick={onClose}
              className="p-1 hover:bg-accent rounded-md transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-4 space-y-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by username or email (@username)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                disabled={isInviting}
              />
              {isSearching && (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-primary" />
              )}
            </div>

            {/* Error message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg"
              >
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <p className="text-sm">{error}</p>
              </motion.div>
            )}

            {/* Search Results */}
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {searchResults.length === 0 && searchQuery && !isSearching && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No users found matching "{searchQuery}"
                </p>
              )}

              {searchResults.length === 0 && !searchQuery && !isSearching && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Search for a user to invite them to your clan
                </p>
              )}

              {searchResults.map((user) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <Card
                    className={`p-3 cursor-pointer transition-all ${
                      selectedUserId === user.id
                        ? 'bg-primary/10 border-primary'
                        : 'hover:bg-accent/50'
                    }`}
                    onClick={() =>
                      setSelectedUserId(
                        selectedUserId === user.id ? null : user.id
                      )
                    }
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">
                          {user.displayName || 'Player'}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {user.email}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        disabled={isInviting || selectedUserId !== user.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleInvite(user.id);
                        }}
                        className="flex-shrink-0 ml-2"
                      >
                        <UserPlus className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2 p-4 border-t border-border">
            <Button variant="outline" onClick={onClose} disabled={isInviting}>
              Cancel
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}