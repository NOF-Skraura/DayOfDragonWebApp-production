import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Server as ServerIcon, Users, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { useServer } from '@/contexts/ServerContext';
import { Server } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';

export function ServerSelection() {
  const navigate = useNavigate();
  const { selectServer } = useServer();
  const [servers, setServers] = useState<Server[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadServers();
  }, []);

  const loadServers = async () => {
    try {
      const serverData = await api.servers.getAll();
      setServers(serverData);
    } catch (error) {
      console.error('Error loading servers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectServer = (server: Server) => {
    selectServer(server);
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading servers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Select Your Server
            </h1>
            <p className="text-xl text-muted-foreground">
              Choose a server to manage your dragons and clan
            </p>
          </div>

          {servers.length === 0 ? (
            <Card className="max-w-md mx-auto">
              <CardContent className="pt-6 text-center">
                <ServerIcon className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  No servers available yet. Check back soon!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {servers.map((server, index) => (
                <motion.div
                  key={server.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <Card
                    className="cursor-pointer hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-primary/20"
                    onClick={() => handleSelectServer(server)}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-2xl mb-2">
                            {server.name}
                          </CardTitle>
                          {server.region && (
                            <CardDescription className="text-sm">
                              {server.region}
                            </CardDescription>
                          )}
                        </div>
                        <ServerIcon className="h-8 w-8 text-primary" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      {server.description && (
                        <p className="text-sm text-muted-foreground mb-4">
                          {server.description}
                        </p>
                      )}
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Users className="h-4 w-4 mr-2" />
                        <span>Active Community</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-12 text-center"
          >
            <p className="text-sm text-muted-foreground mb-4">
              Don't see your server? Contact an administrator to add it.
            </p>
            <a href="https://discord.gg/dayofdragons" target="_blank" rel="noopener noreferrer">
              <Button variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                Request Server Addition
              </Button>
            </a>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}