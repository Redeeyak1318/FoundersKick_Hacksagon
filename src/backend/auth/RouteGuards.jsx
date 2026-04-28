import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

/**
 * GuestRoute: Shows the landing page for guests.
 * After OAuth: redirects via justSignedIn flag.
 * Already authenticated: shows landing (no auto-redirect).
 */
export function GuestRoute({ children }) {
  const { initializing, user, profile, profileLoading, justSignedIn, clearJustSignedIn } = useAuth();

  if (initializing) return null; // No blocking loader — renders nothing briefly

  if (user && justSignedIn) {
    if (profileLoading) return null;
    clearJustSignedIn();
    return <Navigate to={profile ? '/dashboard' : '/setup-profile'} replace />;
  }

  return children;
}

/**
 * SetupRoute: profile setup for logged-in users without a profile.
 */
export function SetupRoute({ children }) {
  const { initializing, user, profile, profileLoading } = useAuth();

  if (initializing) return null;
  if (!user) return <Navigate to="/" replace />;
  if (profileLoading && !profile) return null;
  if (profile) return <Navigate to="/dashboard" replace />;

  return children;
}

/**
 * ProtectedRoute: logged-in users with a profile.
 */
export function ProtectedRoute({ children }) {
  const { initializing, user, profile, profileLoading } = useAuth();

  if (initializing) return null;
  if (!user) return <Navigate to="/" replace />;
  if (profileLoading && !profile) return null;
  if (!profile && !profileLoading) return <Navigate to="/setup-profile" replace />;

  return children;
}
