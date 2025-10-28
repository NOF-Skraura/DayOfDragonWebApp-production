import { useState } from 'react';
import { Crown, Shield, Users, MoreVertical, UserMinus, ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface Member {
  id: string;
  role: 'chief' | 'chieftain' | 'member';
  displayName?: string;
}

interface MemberManagementProps {
  members: Member[];
  currentUserId: string;
  isChief: boolean;
  isChieftain: boolean;
  onPromote: (userId: string) => Promise<void>;
  onDemote: (userId: string) => Promise<void>;
  onRemove: (userId: string) => Promise<void>;
}

export function MemberManagement({
  members,
  currentUserId,
  isChief,
  isChieftain,
  onPromote,
  onDemote,
  onRemove,
}: MemberManagementProps) {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleAction = async (action: () => Promise<void>, memberId: string) => {
    setActionLoading(memberId);
    try {
      await action();
      setActiveMenu(null);
    } catch (error) {
      console.error('Error performing action:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const getRoleIcon = (role: Member['role']) => {
    switch (role) {
      case 'chief':
        return <Crown className="h-5 w-5 text-yellow-500" />;
      case 'chieftain':
        return <Shield className="h-5 w-5 text-blue-500" />;
      case 'member':
        return <Users className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getRoleLabel = (role: Member['role']) => {
    switch (role) {
      case 'chief':
        return 'Chief';
      case 'chieftain':
        return 'Chieftain';
      case 'member':
        return 'Member';
    }
  };

  const canManageMember = (member: Member) => {
    // Chief can manage everyone except themselves
    if (isChief && member.id !== currentUserId) return true;
    
    // Chieftains can only manage regular members
    if (isChieftain && member.role === 'member') return true;
    
    return false;
  };

  const sortedMembers = [...members].sort((a, b) => {
    const roleOrder = { chief: 0, chieftain: 1, member: 2 };
    return roleOrder[a.role] - roleOrder[b.role];
  });

  return (
    <div className="space-y-2">
      {sortedMembers.map((member) => {
        const isCurrentUser = member.id === currentUserId;
        const canManage = canManageMember(member);
        const isMenuOpen = activeMenu === member.id;

        return (
          <div
            key={member.id}
            className="flex items-center justify-between p-3 bg-card/50 rounded-lg border border-border hover:bg-card/70 transition-colors"
          >
            <div className="flex items-center gap-3 flex-1">
              {getRoleIcon(member.role)}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium">
                    {member.displayName || (isCurrentUser ? 'You' : 'Player')}
                  </p>
                  {isCurrentUser && <Badge variant="outline">You</Badge>}
                </div>
                <p className="text-sm text-muted-foreground">
                  {getRoleLabel(member.role)}
                </p>
              </div>
            </div>

            {canManage && (
              <div className="relative">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setActiveMenu(isMenuOpen ? null : member.id)}
                  disabled={!!actionLoading}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>

                {isMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setActiveMenu(null)}
                    />
                    <div className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-lg shadow-lg z-20 overflow-hidden">
                      {member.role === 'member' && isChief && (
                        <button
                          onClick={() =>
                            handleAction(() => onPromote(member.id), member.id)
                          }
                          disabled={actionLoading === member.id}
                          className="w-full px-4 py-2 text-left hover:bg-accent flex items-center gap-2 text-sm disabled:opacity-50"
                        >
                          <ArrowUp className="h-4 w-4" />
                          Promote to Chieftain
                        </button>
                      )}

                      {member.role === 'chieftain' && isChief && (
                        <button
                          onClick={() =>
                            handleAction(() => onDemote(member.id), member.id)
                          }
                          disabled={actionLoading === member.id}
                          className="w-full px-4 py-2 text-left hover:bg-accent flex items-center gap-2 text-sm disabled:opacity-50"
                        >
                          <ArrowDown className="h-4 w-4" />
                          Demote to Member
                        </button>
                      )}

                      <button
                        onClick={() =>
                          handleAction(() => onRemove(member.id), member.id)
                        }
                        disabled={actionLoading === member.id}
                        className="w-full px-4 py-2 text-left hover:bg-destructive/10 text-destructive flex items-center gap-2 text-sm disabled:opacity-50"
                      >
                        <UserMinus className="h-4 w-4" />
                        Remove from Clan
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}