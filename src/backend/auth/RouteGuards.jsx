import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';


function AuthLoadingScreen() {
  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <div className="w-12 h-12 border border-red-600 flex items-center justify-center animate-pulse">
          <div className="w-6 h-6 bg-red-600" />
        </div>
        <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-white/40 animate-pulse">
          Initializing...
        </p>
      </div>
    </div>
  );
}

/**
 * GuestRoute: shows children (landing page) for unauthenticated users.
 * Redirects authenticated users to dashboard or setup.
 * Does NOT block on profile loading — uses available profile state.
 */
export function GuestRoute({ children }) {
  const { initializing, user, profile } = useAuth();

  // Only block on auth initialization — NOT profile loading
  if (initializing) return <AuthLoadingScreen />;

  // No user → guest → show the page
  if (!user) return children;

  // User exists — redirect based on current profile state
  // If profile is loaded, go to dashboard; otherwise setup
  if (profile) return <Navigate to="/dashboard" replace />;
  return <Navigate to="/setup-profile" replace />;
}

/**
 * SetupRoute: shows profile setup page for logged-in users without a profile.
 * Does NOT block on profile loading.
 */
export function SetupRoute({ children }) {
  const { initializing, user, profile } = useAuth();

  if (initializing) return <AuthLoadingScreen />;

  // No user → back to landing
  if (!user) return <Navigate to="/" replace />;

  // If profile already loaded → redirect to dashboard
  if (profile) return <Navigate to="/dashboard" replace />;

  // Show setup (profile is null or still loading — either way, show setup)
  return children;
}

/**
 * ProtectedRoute: shows protected content for logged-in users with a profile.
 * Does NOT block on profile loading — if profile hasn't loaded yet,
 * redirect to setup (which will bounce to dashboard once profile loads via refreshProfile).
 */
export function ProtectedRoute({ children }) {
  const { initializing, user, profile, profileLoading } = useAuth();

  if (initializing) return <AuthLoadingScreen />;

  // No user → back to landing
  if (!user) return <Navigate to="/" replace />;

  // If profile is actively loading (first fetch in progress), show a brief loader
  // but only for the first load, not indefinitely
  if (profileLoading && !profile) return <AuthLoadingScreen />;

  // No profile after loading → setup required
  if (!profile && !profileLoading) return <Navigate to="/setup-profile" replace />;

  // Profile is available → render the protected content
  return children;
}
