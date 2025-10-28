import { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Shield, UserPlus, Edit, Trash2, LogOut } from 'lucide-react';
import { useClan } from '@/hooks/useClan';
import { useServer } from '@/contexts/ServerContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ClanForm } from '@/components/clans/ClanForm';
import { MemberManagement } from '@/components/clans/MemberManagement';
import { InviteMemberModal } from '@/components/clans/InviteMemberModal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Clan as ClanType } from '@/types';

export function Clan() {
  const { user } = useAuth();
  const { selectedServer } = useServer();
  const {
    clan,
    loading,
    createClan,
    updateClan,
    addMember,
    removeMember,
    promoteToChieftain,
    demoteFromChieftain,
    leaveClan,
    deleteClan,
  } = useClan();

  const [showClanForm, setShowClanForm] = useState(false);
  const [editingClan, setEditingClan] = useState<ClanType | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showLeaveDialog, setShowLeaveDialog] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);

  if (!selectedServer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-muted-foreground">Please select a server first</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading clan...</p>
        </div>
      </div>
    );
  }

  const handleCreateClan = async (clanData: Omit<ClanType, 'id' | 'createdAt' | 'updatedAt'>) => {
    await createClan(clanData);
    setShowClanForm(false);
  };

  const handleUpdateClan = async (clanData: Omit<ClanType, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!clan) return;
    await updateClan(clan.id, clanData);
    setEditingClan(null);
  };

  const handleEditClick = () => {
    setEditingClan(clan);
  };

  const handleDeleteClan = async () => {
    if (!clan) return;
    await deleteClan(clan.id);
    setShowDeleteDialog(false);
  };

  const handleLeaveClan = async () => {
    await leaveClan();
    setShowLeaveDialog(false);
  };

  if (!clan) {
    return (
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card>
              <CardContent className="py-12 text-center">
                <Shield className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">No Clan Yet</h2>
                <p className="text-muted-foreground mb-6">
                  You're not part of a clan on {selectedServer.name}
                </p>
                <div className="flex gap-4 justify-center">
                  <Button size="lg" onClick={() => setShowClanForm(true)}>
                    <UserPlus className="mr-2 h-5 w-5" />
                    Create Clan
                  </Button>
                  <Button size="lg" variant="outline">
                    Browse Clans
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {showClanForm && selectedServer && user && (
          <ClanForm
            serverId={selectedServer.id}
            userId={user.uid}
            onSubmit={handleCreateClan}
            onClose={() => setShowClanForm(false)}
          />
        )}
      </div>
    );
  }

  const isChief = clan.chiefId === user?.uid;
  const isChieftain = clan.chieftainIds.includes(user?.uid || '');
  const totalMembers = clan.memberIds.length + clan.chieftainIds.length + 1;

  // Prepare members list for MemberManagement component
  const allMembers = [
    { id: clan.chiefId, role: 'chief' as const },
    ...clan.chieftainIds.map((id) => ({ id, role: 'chieftain' as const })),
    ...clan.memberIds.map((id) => ({ id, role: 'member' as const })),
  ];

  // Get all member IDs for the invite modal
  const allMemberIds = [clan.chiefId, ...clan.chieftainIds, ...clan.memberIds];

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Clan Header */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <CardTitle className="text-3xl">{clan.name}</CardTitle>
                    {clan.tag && (
                      <Badge variant="outline" className="text-lg">
                        [{clan.tag}]
                      </Badge>
                    )}
                  </div>
                  {clan.description && (
                    <p className="text-muted-foreground">{clan.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {(isChief || isChieftain) && (
                    <Button size="sm" variant="outline" onClick={handleEditClick}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                  )}
                  <Shield className="h-12 w-12 text-primary" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex gap-6 text-sm">
                <div>
                  <p className="text-muted-foreground mb-1">Total Members</p>
                  <p className="text-2xl font-bold">{totalMembers}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">Chieftains</p>
                  <p className="text-2xl font-bold">{clan.chieftainIds.length}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">Members</p>
                  <p className="text-2xl font-bold">{clan.memberIds.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* All Members */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center">
                  <Users className="mr-2 h-5 w-5 text-green-500" />
                  All Members ({totalMembers})
                </span>
                {(isChief || isChieftain) && (
                  <Button size="sm" onClick={() => setShowInviteModal(true)}>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Invite Member
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <MemberManagement
                members={allMembers}
                currentUserId={user?.uid || ''}
                isChief={isChief}
                isChieftain={isChieftain}
                onPromote={(userId) => promoteToChieftain(clan.id, userId)}
                onDemote={(userId) => demoteFromChieftain(clan.id, userId)}
                onRemove={(userId) => removeMember(clan.id, userId)}
              />
            </CardContent>
          </Card>

          {/* Clan Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-6"
          >
            <Card>
              <CardHeader>
                <CardTitle>Clan Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {!isChief && (
                    <Button
                      variant="outline"
                      onClick={() => setShowLeaveDialog(true)}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Leave Clan
                    </Button>
                  )}
                  {isChief && (
                    <Button
                      variant="destructive"
                      onClick={() => setShowDeleteDialog(true)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete Clan
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>

      {/* Dialogs */}
      {editingClan && selectedServer && user && (
        <ClanForm
          clan={editingClan}
          serverId={selectedServer.id}
          userId={user.uid}
          onSubmit={handleUpdateClan}
          onClose={() => setEditingClan(null)}
        />
      )}

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Delete Clan"
        message="Are you sure you want to delete this clan? This action cannot be undone and all clan data will be permanently lost."
        confirmLabel="Delete Clan"
        variant="danger"
        onConfirm={handleDeleteClan}
        onCancel={() => setShowDeleteDialog(false)}
      />

      <ConfirmDialog
        isOpen={showLeaveDialog}
        title="Leave Clan"
        message="Are you sure you want to leave this clan? You will need to be re-invited to join again."
        confirmLabel="Leave Clan"
        variant="warning"
        onConfirm={handleLeaveClan}
        onCancel={() => setShowLeaveDialog(false)}
      />

      <InviteMemberModal
        isOpen={showInviteModal}
        currentMembers={allMemberIds}
        currentUserId={user?.uid || ''}
        onInvite={(userId) => addMember(clan?.id || '', userId)}
        onClose={() => setShowInviteModal(false)}
      />
    </div>
  );
}