import { motion } from 'framer-motion';
import { Flame, Egg, Gem, Users } from 'lucide-react';
import { useServer } from '@/contexts/ServerContext';
import { useDragons } from '@/hooks/useDragons';
import { useNests } from '@/hooks/useNests';
import { useCrystals } from '@/hooks/useCrystals';
import { useClan } from '@/hooks/useClan';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatDistanceToNow } from '@/lib/utils';

export function Dashboard() {
  const { selectedServer } = useServer();
  const { dragons, loading: dragonsLoading } = useDragons();
  const { nests, loading: nestsLoading } = useNests(true);
  const { crystals, loading: crystalsLoading } = useCrystals(true);
  const { clan, loading: clanLoading } = useClan();

  const activeCrystals = crystals.filter(c => c.status === 'active');
  const activeNests = nests.filter(n => n.status === 'active');

  const stats = [
    {
      title: 'My Dragons',
      value: dragonsLoading ? '...' : dragons.length,
      icon: Flame,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
    },
    {
      title: 'Active Nests',
      value: nestsLoading ? '...' : activeNests.length,
      icon: Egg,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'Active Crystals',
      value: crystalsLoading ? '...' : activeCrystals.length,
      icon: Gem,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      title: 'Clan Members',
      value: clanLoading ? '...' : clan ? (clan.memberIds?.length ?? 0) + (clan.chieftainIds?.length ?? 0) + 1 : 0,
      icon: Users,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
  ];

  if (!selectedServer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-muted-foreground">Please select a server first</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back to {selectedServer.name}
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">
                          {stat.title}
                        </p>
                        <p className="text-3xl font-bold">{stat.value}</p>
                      </div>
                      <div className={`${stat.bgColor} p-3 rounded-lg`}>
                        <stat.icon className={`h-6 w-6 ${stat.color}`} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Recent Crystals */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Gem className="mr-2 h-5 w-5 text-purple-500" />
                    Recent Crystal Spawns
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {crystalsLoading ? (
                    <p className="text-muted-foreground">Loading...</p>
                  ) : activeCrystals.length === 0 ? (
                    <p className="text-muted-foreground">No active crystals reported</p>
                  ) : (
                    <div className="space-y-3">
                      {activeCrystals.slice(0, 5).map((crystal) => (
                        <div
                          key={crystal.id}
                          className="flex items-center justify-between p-3 bg-card/50 rounded-lg border border-border"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: crystal.color }}
                            />
                            <div>
                              <p className="font-medium capitalize">{crystal.color}</p>
                              <p className="text-sm text-muted-foreground">
                                {crystal.location}
                              </p>
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(crystal.reportedAt)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Active Nests */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Egg className="mr-2 h-5 w-5 text-green-500" />
                    Active Nests
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {nestsLoading ? (
                    <p className="text-muted-foreground">Loading...</p>
                  ) : activeNests.length === 0 ? (
                    <p className="text-muted-foreground">No active nests</p>
                  ) : (
                    <div className="space-y-3">
                      {activeNests.slice(0, 5).map((nest) => (
                        <div
                          key={nest.id}
                          className="flex items-center justify-between p-3 bg-card/50 rounded-lg border border-border"
                        >
                          <div>
                            <p className="font-medium">{nest.species}</p>
                            <p className="text-sm text-muted-foreground">
                              {nest.eggCount} eggs
                            </p>
                          </div>
                          <Badge variant="default">Active</Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Clan Info */}
          {clan && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mt-6"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Users className="mr-2 h-5 w-5 text-blue-500" />
                    Your Clan: {clan.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {clan.description}
                      </p>
                      <div className="flex gap-4 text-sm">
                        <span>
                          <strong>{(clan.memberIds?.length ?? 0) + (clan.chieftainIds?.length ?? 0) + 1}</strong> members
                        </span>
                        <span>
                          <strong>{clan.chieftainIds?.length ?? 0}</strong> chieftains
                        </span>
                      </div>
                    </div>
                    {clan.tag && (
                      <Badge variant="outline" className="text-lg">
                        [{clan.tag}]
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}