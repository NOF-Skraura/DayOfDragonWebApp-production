import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ServerProvider } from './contexts/ServerContext';
import { FeatureToggleProvider, useFeatureToggle } from './contexts/FeatureToggleContext';
import { MainLayout } from './components/layout/MainLayout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Spinner } from './components/ui/Spinner';

// Lazy load pages for code splitting
const Landing = lazy(() => import('./pages/Landing').then(m => ({ default: m.Landing })));
const Auth = lazy(() => import('./pages/Auth').then(m => ({ default: m.Auth })));
const ServerSelection = lazy(() => import('./pages/ServerSelection').then(m => ({ default: m.ServerSelection })));
const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const Dragons = lazy(() => import('./pages/Dragons').then(m => ({ default: m.Dragons })));
const Nests = lazy(() => import('./pages/Nests').then(m => ({ default: m.Nests })));
const Crystals = lazy(() => import('./pages/Crystals').then(m => ({ default: m.Crystals })));
const Notifications = lazy(() => import('./pages/Notifications').then(m => ({ default: m.Notifications })));
const Clan = lazy(() => import('./pages/Clan').then(m => ({ default: m.Clan })));
const Profile = lazy(() => import('./pages/Profile').then(m => ({ default: m.Profile })));
const Admin = lazy(() => import('./pages/Admin').then(m => ({ default: m.Admin })));

// Loading fallback component
function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="text-center">
        <Spinner size="lg" className="text-primary mb-4" />
        <p className="text-lg font-medium text-gray-700 dark:text-gray-300">Loading page...</p>
      </div>
    </div>
  );
}

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200 dark:border-gray-700 border-t-primary mx-auto mb-4" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-8 w-8 bg-primary/20 rounded-full animate-pulse" />
            </div>
          </div>
          <p className="text-lg font-medium text-gray-700 dark:text-gray-300">Loading...</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Please wait</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

// Feature Protected Route Component - redirects to dashboard if feature is disabled
function FeatureProtectedRoute({ featureName, children }: { featureName: string; children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { features, loading: featuresLoading } = useFeatureToggle();

  if (loading || featuresLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200 dark:border-gray-700 border-t-primary mx-auto mb-4" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-8 w-8 bg-primary/20 rounded-full animate-pulse" />
            </div>
          </div>
          <p className="text-lg font-medium text-gray-700 dark:text-gray-300">Loading...</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Please wait</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  // If feature is disabled, redirect to dashboard
  if (features[featureName] === false) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Auth />} />
        <Route
          path="/servers"
          element={
            <ProtectedRoute>
              <ServerSelection />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dragons"
          element={
            <ProtectedRoute>
              <FeatureProtectedRoute featureName="Dragons">
                <Dragons />
              </FeatureProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/nests"
          element={
            <ProtectedRoute>
              <FeatureProtectedRoute featureName="Nests">
                <Nests />
              </FeatureProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/crystals"
          element={
            <ProtectedRoute>
              <FeatureProtectedRoute featureName="Crystals">
                <Crystals />
              </FeatureProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <FeatureProtectedRoute featureName="Notifications">
                <Notifications />
              </FeatureProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/clan"
          element={
            <ProtectedRoute>
              <FeatureProtectedRoute featureName="Clan">
                <Clan />
              </FeatureProtectedRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <Admin />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <FeatureToggleProvider>
            <ServerProvider>
              <Toaster position="top-right" richColors />
              <MainLayout>
                <AppRoutes />
              </MainLayout>
            </ServerProvider>
          </FeatureToggleProvider>
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;