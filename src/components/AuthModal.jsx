import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../backend/auth/AuthContext';

const AuthModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { user, profile, profileLoading, initializing } = useAuth();

  // After auth completes (user logged in via OAuth redirect), route accordingly
  useEffect(() => {
    if (!isOpen || initializing || !user) return;

    // Wait for profile to finish loading before routing
    if (profileLoading) return;

    // Profile loaded — route to correct destination
    if (profile) {
      onClose();
      navigate('/dashboard', { replace: true });
    } else {
      onClose();
      navigate('/setup-profile', { replace: true });
    }
  }, [isOpen, user, profile, profileLoading, initializing, navigate, onClose]);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    if (!supabase) {
      console.error('[Auth] Supabase client is not initialized. Check your environment variables.');
      return;
    }
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) {
        console.error('[Auth] Google OAuth sign-in failed:', error.message);
      }
      // Note: onClose() removed here because OAuth redirects away from the page
    } catch (err) {
      console.error('[Auth] Unexpected error during Google OAuth sign-in:', err);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center backdrop-blur-sm"
      style={{ backgroundColor: 'var(--bg-overlay)' }}
      onClick={onClose}
    >
      <div
        className="p-8 w-full max-w-sm relative shadow-2xl shadow-red-900/10"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          border: '1px solid var(--border-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-4 right-4 transition-colors"
          style={{ color: 'var(--text-muted)' }}
          onClick={onClose}
          onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h2 className="font-bebas text-3xl mb-8 tracking-wide text-center" style={{ color: 'var(--text-primary)' }}>Sign in to FoundersKick</h2>

        <button
          onClick={handleGoogleSignIn}
          className="w-full flex items-center justify-center gap-3 px-6 py-4 transition-all font-mono text-xs tracking-widest uppercase"
          style={{
            border: '1px solid var(--border-hover)',
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-secondary)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--text-primary)';
            e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--border-hover)';
            e.currentTarget.style.backgroundColor = 'var(--bg-surface)';
          }}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Continue with Google
        </button>
      </div>
    </div>
  );
};

export default AuthModal;

