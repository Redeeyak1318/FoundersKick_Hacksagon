import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';


function AuthLoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="flex flex-col items-center gap-6">
        <div className="w-12 h-12 border border-red-600 flex items-center justify-center animate-pulse">
          <div className="w-6 h-6 bg-red-600" />
        </div>
        <p className="font-mono text-[10px] tracking-[0.4em] uppercase animate-pulse" style={{ color: 'var(--text-muted)' }}>
          Initializing...
        </p>
      </div>
    </div>
  );
}

/**
 * GuestRoute: ALWAYS shows children (landing page).
 * The landing page is always the first thing users see.
 * Sign-in is triggered explicitly via the AuthModal.
 */
export function GuestRoute({ children }) {
  const { initializing } = useAuth();

  // Only block on auth initialization
  if (initializing) return <AuthLoadingScreen />;

  // Always show the landing page — users must explicitly navigate away
  return children;
}

/**
 * SetupRoute: shows profile setup for logged-in users without a profile.
 * If the user already has a profile, redirect to dashboard.
 * If not logged in, redirect to landing.
 */
export function SetupRoute({ children }) {
  const { initializing, user, profile, profileLoading } = useAuth();

  if (initializing) return <AuthLoadingScreen />;

  // No user → back to landing
  if (!user) return <Navigate to="/" replace />;

  // If profile is loading, wait
  if (profileLoading && !profile) return <AuthLoadingScreen />;

  // If user already has a profile → go to dashboard (skip setup)
  if (profile) return <Navigate to="/dashboard" replace />;

  // No profile → show setup form
  return children;
}

/**
 * ProtectedRoute: shows protected content for logged-in users with a profile.
 * No user → landing. No profile → setup.
 */
export function ProtectedRoute({ children }) {
  const { initializing, user, profile, profileLoading } = useAuth();

  if (initializing) return <AuthLoadingScreen />;

  // No user → back to landing
  if (!user) return <Navigate to="/" replace />;

  // If profile is actively loading (first fetch in progress), show a brief loader
  if (profileLoading && !profile) return <AuthLoadingScreen />;

  // No profile after loading → setup required
  if (!profile && !profileLoading) return <Navigate to="/setup-profile" replace />;

  // Profile is available → render the protected content
  return children;
}
