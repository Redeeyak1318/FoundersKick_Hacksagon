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
 * GuestRoute: Shows the landing page for guests.
 * 
 * After OAuth login:
 *   - If justSignedIn flag is set, redirect to /dashboard or /setup-profile
 *   - This handles the post-OAuth redirect seamlessly
 * 
 * For already-authenticated users visiting "/" directly:
 *   - Show the landing page (no auto-redirect)
 *   - Landing page conditionally shows "Dashboard" button instead of "Sign In"
 */
export function GuestRoute({ children }) {
  const { initializing, user, profile, profileLoading, justSignedIn, clearJustSignedIn } = useAuth();

  // Block on auth initialization
  if (initializing) return <AuthLoadingScreen />;

  // Post-OAuth redirect: user just signed in via OAuth
  if (user && justSignedIn) {
    // Wait for profile to finish loading before routing
    if (profileLoading) return <AuthLoadingScreen />;

    // Clear the flag so future visits to "/" won't redirect
    clearJustSignedIn();

    if (profile) {
      return <Navigate to="/dashboard" replace />;
    } else {
      return <Navigate to="/setup-profile" replace />;
    }
  }

  // Normal case: show landing page (even if authenticated)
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
