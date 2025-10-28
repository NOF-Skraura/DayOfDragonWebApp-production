import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Server } from '@/types';

interface ServerContextType {
  selectedServer: Server | null;
  setSelectedServer: (server: Server | null) => void;
  selectServer: (server: Server | null) => void;
}

const ServerContext = createContext<ServerContextType | undefined>(undefined);

export function ServerProvider({ children }: { children: ReactNode }) {
  const [selectedServer, setSelectedServer] = useState<Server | null>(() => {
    const saved = localStorage.getItem('selectedServer');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (selectedServer) {
      localStorage.setItem('selectedServer', JSON.stringify(selectedServer));
    } else {
      localStorage.removeItem('selectedServer');
    }
  }, [selectedServer]);

  return (
    <ServerContext.Provider value={{ selectedServer, setSelectedServer, selectServer: setSelectedServer }}>
      {children}
    </ServerContext.Provider>
  );
}

export function useServer() {
  const context = useContext(ServerContext);
  if (context === undefined) {
    throw new Error('useServer must be used within a ServerProvider');
  }
  return context;
}