import { motion } from 'framer-motion';
import { User as UserIcon, Settings, Shield, LogOut, Sun, Moon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/hooks/useTheme';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatDate } from '@/lib/utils';

export function Profile() {
  const { user, signOut } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-muted-foreground">Please sign in first</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Profile</h1>
            <p className="text-muted-foreground">
              Manage your account and privacy settings
            </p>
          </div>

          {/* User Info */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <UserIcon className="mr-2 h-5 w-5" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-6">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-2xl font-bold text-white">
                  {user.displayName?.[0] || user.email?.[0] || 'U'}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-1">
                    {user.displayName || 'Dragon Breeder'}
                  </h3>
                  <p className="text-muted-foreground mb-3">{user.email}</p>
                  <div className="flex gap-2">
                    <Badge variant="outline">
                      Member since {formatDate(user.createdAt)}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Theme Preferences */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="mr-2 h-5 w-5" />
                Theme Preferences
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-3 bg-card/50 rounded-lg border border-border">
                <div className="flex items-center gap-2">
                  {isDark ? (
                    <Moon className="h-5 w-5 text-blue-400" />
                  ) : (
                    <Sun className="h-5 w-5 text-yellow-400" />
                  )}
                  <div>
                    <p className="font-medium">
                      {isDark ? 'Dark Mode' : 'Light Mode'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {isDark
                        ? 'Currently using dark theme'
                        : 'Currently using light theme'}
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={toggleTheme}>
                  {isDark ? 'Switch to Light' : 'Switch to Dark'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Privacy Settings */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="mr-2 h-5 w-5" />
                Privacy Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-card/50 rounded-lg border border-border">
                  <div>
                    <p className="font-medium">Show Dragons</p>
                    <p className="text-sm text-muted-foreground">
                      Allow others to see your dragon collection
                    </p>
                  </div>
                  <Button variant="outline" size="sm">
                    Enabled
                  </Button>
                </div>
                <div className="flex items-center justify-between p-3 bg-card/50 rounded-lg border border-border">
                  <div>
                    <p className="font-medium">Show Nests</p>
                    <p className="text-sm text-muted-foreground">
                      Allow others to see your nest information
                    </p>
                  </div>
                  <Button variant="outline" size="sm">
                    Enabled
                  </Button>
                </div>
                <div className="flex items-center justify-between p-3 bg-card/50 rounded-lg border border-border">
                  <div>
                    <p className="font-medium">Show Clan</p>
                    <p className="text-sm text-muted-foreground">
                      Display your clan affiliation
                    </p>
                  </div>
                  <Button variant="outline" size="sm">
                    Enabled
                  </Button>
                </div>
                <div className="flex items-center justify-between p-3 bg-card/50 rounded-lg border border-border">
                  <div>
                    <p className="font-medium">Public Profile</p>
                    <p className="text-sm text-muted-foreground">
                      Make your profile visible to other players
                    </p>
                  </div>
                  <Button variant="outline" size="sm">
                    Enabled
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="mr-2 h-5 w-5" />
                Account Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button variant="outline">
                  Edit Profile
                </Button>
                <Button variant="outline" onClick={signOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}