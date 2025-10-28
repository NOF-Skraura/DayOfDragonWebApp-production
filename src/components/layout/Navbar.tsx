import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useServer } from '@/contexts/ServerContext';
import { useFeatureToggle } from '@/contexts/FeatureToggleContext';
import { Button } from '@/components/ui/Button';
import { LogOut, User, Server, Shield } from 'lucide-react';
import { useState } from 'react';

export function Navbar() {
  const { user, signOut } = useAuth();
  const { selectedServer } = useServer();
  const { features, isAdmin } = useFeatureToggle();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (!user) return null;

  // Navigation items with feature toggle mappings
  const navItems = [
    { label: 'Dashboard', path: '/dashboard', feature: 'Dashboard' },
    { label: 'Dragons', path: '/dragons', feature: 'Dragons' },
    { label: 'Nests', path: '/nests', feature: 'Nests' },
    { label: 'Crystals', path: '/crystals', feature: 'Crystals' },
    { label: 'Notifications', path: '/notifications', feature: 'Notifications' },
    { label: 'Clan', path: '/clan', feature: 'Clan' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-card border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/servers" className="flex items-center space-x-2">
            <img 
              src="/dragon-icon.svg" 
              alt="Day of Dragons" 
              className="h-8 w-8 object-contain"
            />
            <span className="text-xl font-bold fantasy-text">Day of Dragons</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            {selectedServer && (
              <>
                {navItems.map((item) => {
                  const isDisabled = item.feature && features[item.feature] === false;
                  
                  return isDisabled ? (
                    <div
                      key={item.path}
                      className="text-gray-400 dark:text-gray-500 cursor-not-allowed opacity-50 relative group"
                      title={`${item.label} is currently disabled`}
                    >
                      {item.label}
                      <div className="absolute hidden group-hover:block bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-xs py-1 px-2 rounded whitespace-nowrap -bottom-8 left-1/2 -translate-x-1/2 pointer-events-none">
                        Disabled by admin
                      </div>
                    </div>
                  ) : (
                    <Link 
                      key={item.path}
                      to={item.path}
                      className="text-foreground hover:text-primary transition-colors"
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </>
            )}
          </div>

          {/* Right side */}
          <div className="flex items-center space-x-4">
            {/* Server Selector */}
            {selectedServer && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/servers')}
                className="hidden md:flex items-center space-x-2"
              >
                <Server className="h-4 w-4" />
                <span>{selectedServer.name}</span>
              </Button>
            )}

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-2 hover:opacity-80 transition-opacity"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold">
                  {user.displayName?.[0] || user.email?.[0] || 'U'}
                </div>
                <span className="hidden md:block">{user.displayName || 'User'}</span>
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-lg shadow-lg py-1">
                  <Link
                    to="/profile"
                    className="flex items-center space-x-2 px-4 py-2 hover:bg-accent transition-colors"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <User className="h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                  {isAdmin && (
                    <>
                      <div className="border-t border-border my-1" />
                      <Link
                        to="/admin"
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-accent transition-colors text-amber-600 dark:text-amber-500"
                        onClick={() => setShowUserMenu(false)}
                      >
                        <Shield className="h-4 w-4" />
                        <span>Admin Panel</span>
                      </Link>
                    </>
                  )}
                  <button
                    onClick={handleSignOut}
                    className="flex items-center space-x-2 px-4 py-2 hover:bg-accent transition-colors w-full text-left"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}