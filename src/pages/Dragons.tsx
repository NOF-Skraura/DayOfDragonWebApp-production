import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Filter, Search } from 'lucide-react';
import { useDragons } from '@/hooks/useDragons';
import { useDebounce } from '@/hooks/useDebounce';
import { useServer } from '@/contexts/ServerContext';
import { Dragon, DragonSpecies, DragonGender } from '@/types';
import { DragonCard } from '@/components/dragons/DragonCard';
import { DragonForm } from '@/components/dragons/DragonForm';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';
import { DragonCardSkeleton } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';

export function Dragons() {
  const { selectedServer } = useServer();
  const { dragons, loading, createDragon, updateDragon, deleteDragon } = useDragons();
  const [activeTab, setActiveTab] = useState<'my-dragons' | 'explore'>('my-dragons');
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [filterSpecies, setFilterSpecies] = useState<DragonSpecies | 'all'>('all');
  const [filterGender, setFilterGender] = useState<DragonGender | 'all'>('all');
  const [exploreSearchTerm, setExploreSearchTerm] = useState('');
  const debouncedExploreSearchTerm = useDebounce(exploreSearchTerm, 300);
  const [exploreFilterSpecies, setExploreFilterSpecies] = useState<DragonSpecies | 'all'>('all');
  const [exploreFilterGender, setExploreFilterGender] = useState<DragonGender | 'all'>('all');
  const [exploreFilterOwner, setExploreFilterOwner] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingDragon, setEditingDragon] = useState<Dragon | undefined>();
  const [exploreDragons, setExploreDragons] = useState<Dragon[]>([]);
  const [exploreLoading, setExploreLoading] = useState(false);

  // Load all dragons for explore tab when tab changes
  useEffect(() => {
    if (activeTab === 'explore' && selectedServer) {
      loadExploreDragons();
    }
  }, [activeTab, selectedServer]);

  const loadExploreDragons = async () => {
    if (!selectedServer) return;
    setExploreLoading(true);
    try {
      const data = await api.dragons.getAllUsers(selectedServer.id);
      setExploreDragons(data);
    } catch (error) {
      console.error('Error loading explore dragons:', error);
    } finally {
      setExploreLoading(false);
    }
  };

  const filteredDragons = dragons.filter(dragon => {
    // If there's a search term, check if dragon name includes it (show dragons without names if no search)
    const matchesSearch = !debouncedSearchTerm || (dragon.name && dragon.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()));
    const matchesSpecies = filterSpecies === 'all' || dragon.species === filterSpecies;
    const matchesGender = filterGender === 'all' || dragon.gender === filterGender;
    return matchesSearch && matchesSpecies && matchesGender;
  });

  const filteredExploreDragons = exploreDragons.filter(dragon => {
    const matchesSearch = !debouncedExploreSearchTerm || 
      (dragon.name && dragon.name.toLowerCase().includes(debouncedExploreSearchTerm.toLowerCase())) ||
      (dragon.ownerName && dragon.ownerName.toLowerCase().includes(debouncedExploreSearchTerm.toLowerCase())) ||
      (dragon.skin && dragon.skin.toLowerCase().includes(debouncedExploreSearchTerm.toLowerCase()));
    const matchesSpecies = exploreFilterSpecies === 'all' || dragon.species === exploreFilterSpecies;
    const matchesGender = exploreFilterGender === 'all' || dragon.gender === exploreFilterGender;
    const matchesOwner = !exploreFilterOwner || (dragon.ownerName && dragon.ownerName.toLowerCase().includes(exploreFilterOwner.toLowerCase()));
    return matchesSearch && matchesSpecies && matchesGender && matchesOwner;
  });

  const handleCreate = async (data: Partial<Dragon>) => {
    await createDragon(data as Omit<Dragon, 'id' | 'createdAt' | 'updatedAt'>);
  };

  const handleUpdate = async (data: Partial<Dragon>) => {
    if (!editingDragon) return;
    await updateDragon(editingDragon.id, data);
    setEditingDragon(undefined);
  };

  const handleDelete = async (dragonId: string) => {
    if (window.confirm('Are you sure you want to delete this dragon?')) {
      try {
        await deleteDragon(dragonId);
      } catch (error) {
        console.error('Error deleting dragon:', error);
      }
    }
  };

  if (!selectedServer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-muted-foreground">Please select a server first</p>
      </div>
    );
  }

  const renderMyDragonsTab = () => (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">My Dragons</h1>
          <p className="text-muted-foreground">
            Manage your dragon collection on {selectedServer.name}
          </p>
        </div>
        <Button size="lg" onClick={() => setShowAddDialog(true)}>
          <Plus className="mr-2 h-5 w-5" />
          Add Dragon
        </Button>
      </div>

      {/* Search and Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by dragon name, skin..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="mr-2 h-4 w-4" />
              Filters
            </Button>
          </div>

          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 pt-4 border-t border-border"
            >
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Species
                  </label>
                  <select
                    value={filterSpecies}
                    onChange={(e) => setFilterSpecies(e.target.value as DragonSpecies | 'all')}
                    className="w-full bg-background border border-border rounded-md px-3 py-2"
                  >
                    <option value="all">All Species</option>
                    <option value="Inferno Ravager">Inferno Ravager</option>
                    <option value="Flamme Stalker">Flamme Stalker</option>
                    <option value="Biolumin">Biolumin</option>
                    <option value="Broodwatcher">Broodwatcher</option>
                    <option value="Blitz Striker">Blitz Striker</option>
                    <option value="Shadow Scale">Shadow Scale</option>
                    <option value="Acid Spitter Drake">Acid Spitter Drake</option>
                    <option value="Singe Crest Wyvern" disabled>Singe Crest Wyvern (N/A)</option>
                    <option value="Feathered Zygovo" disabled>Feathered Zygovo (N/A)</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Gender
                  </label>
                  <select
                    value={filterGender}
                    onChange={(e) => setFilterGender(e.target.value as DragonGender | 'all')}
                    className="w-full bg-background border border-border rounded-md px-3 py-2"
                  >
                    <option value="all">All Genders</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Dragons Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <DragonCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredDragons.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              {debouncedSearchTerm || filterSpecies !== 'all' || filterGender !== 'all'
                ? 'No dragons match your filters'
                : 'No dragons yet. Add your first dragon to get started!'}
            </p>
            <Button onClick={() => setShowAddDialog(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Dragon
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="mb-4 text-sm text-muted-foreground">
            Showing {filteredDragons.length} of {dragons.length} dragons
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDragons.map((dragon) => (
              <DragonCard
                key={dragon.id}
                dragon={dragon}
                onEdit={() => setEditingDragon(dragon)}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </>
      )}
    </>
  );

  const renderExploreTab = () => (
    <>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Explore All Dragons</h1>
        <p className="text-muted-foreground">
          Discover dragons from all players on {selectedServer.name}
        </p>
      </div>

      {/* Search and Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by dragon name, owner, or skin..."
                value={exploreSearchTerm}
                onChange={(e) => setExploreSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="mr-2 h-4 w-4" />
              Filters
            </Button>
          </div>

          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 pt-4 border-t border-border"
            >
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Species
                  </label>
                  <select
                    value={exploreFilterSpecies}
                    onChange={(e) => setExploreFilterSpecies(e.target.value as DragonSpecies | 'all')}
                    className="w-full bg-background border border-border rounded-md px-3 py-2"
                  >
                    <option value="all">All Species</option>
                    <option value="Inferno Ravager">Inferno Ravager</option>
                    <option value="Flamme Stalker">Flamme Stalker</option>
                    <option value="Biolumin">Biolumin</option>
                    <option value="Broodwatcher">Broodwatcher</option>
                    <option value="Blitz Striker">Blitz Striker</option>
                    <option value="Shadow Scale">Shadow Scale</option>
                    <option value="Acid Spitter Drake">Acid Spitter Drake</option>
                    <option value="Singe Crest Wyvern" disabled>Singe Crest Wyvern (N/A)</option>
                    <option value="Feathered Zygovo" disabled>Feathered Zygovo (N/A)</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Gender
                  </label>
                  <select
                    value={exploreFilterGender}
                    onChange={(e) => setExploreFilterGender(e.target.value as DragonGender | 'all')}
                    className="w-full bg-background border border-border rounded-md px-3 py-2"
                  >
                    <option value="all">All Genders</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium mb-2 block">
                    Owner Username
                  </label>
                  <Input
                    placeholder="Search by owner username..."
                    value={exploreFilterOwner}
                    onChange={(e) => setExploreFilterOwner(e.target.value)}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Dragons Grid */}
      {exploreLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <DragonCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredExploreDragons.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              No dragons match your filters
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="mb-4 text-sm text-muted-foreground">
            Showing {filteredExploreDragons.length} of {exploreDragons.length} dragons
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExploreDragons.map((dragon) => (
              <DragonCard
                key={dragon.id}
                dragon={dragon}
                showOwner={true}
              />
            ))}
          </div>
        </>
      )}
    </>
  );

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Tabs */}
          <div className="mb-8 flex gap-2">
            <Button
              variant={activeTab === 'my-dragons' ? 'default' : 'outline'}
              onClick={() => setActiveTab('my-dragons')}
              size="lg"
            >
              My Dragons
            </Button>
            <Button
              variant={activeTab === 'explore' ? 'default' : 'outline'}
              onClick={() => setActiveTab('explore')}
              size="lg"
            >
              Explore All Dragons
            </Button>
          </div>

          {/* Tab Content */}
          {activeTab === 'my-dragons' ? renderMyDragonsTab() : renderExploreTab()}
        </motion.div>

        {/* Dragon Forms */}
        <DragonForm
          open={showAddDialog}
          onClose={() => setShowAddDialog(false)}
          onSubmit={handleCreate}
          serverId={selectedServer.id}
        />

        <DragonForm
          open={!!editingDragon}
          onClose={() => setEditingDragon(undefined)}
          onSubmit={handleUpdate}
          dragon={editingDragon}
          serverId={selectedServer.id}
        />
      </div>
    </div>
  );
}