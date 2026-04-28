import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { getProfile } from '../services/profileService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [justSignedIn, setJustSignedIn] = useState(false);
  const initCompleted = useRef(false);
  const profileFetchId = useRef(0); // Track latest fetch to ignore stale results

  // ── Finish auth initialization (idempotent) ──────────────────────────
  const finishInit = useCallback(() => {
    if (!initCompleted.current) {
      initCompleted.current = true;
      console.log('[AuthContext] ✅ Initialization complete — setting initializing = false');
      setInitializing(false);
    }
  }, []);

  // ── Clear justSignedIn flag (called by RouteGuards after redirect) ──
  const clearJustSignedIn = useCallback(() => {
    setJustSignedIn(false);
  }, []);

  // ── Load profile (fire-and-forget — never blocks auth init) ──────────
  const loadProfile = useCallback(async (userId) => {
    if (!userId) {
      console.log('[AuthContext] loadProfile called with no userId — clearing profile');
      setProfile(null);
      setProfileLoading(false);
      return null;
    }

    // Increment fetch ID so stale fetches are ignored
    const fetchId = ++profileFetchId.current;
    console.log('[AuthContext] 📦 Starting profile fetch for:', userId, '(fetchId:', fetchId, ')');
    setProfileLoading(true);

    // Safety timeout: if profile fetch takes >5s, stop waiting
    const profileTimeout = setTimeout(() => {
      if (profileFetchId.current === fetchId) {
        console.warn('[AuthContext] ⚠️ Profile fetch timeout (5s) — forcing profileLoading = false');
        setProfileLoading(false);
      }
    }, 5000);

    try {
      const data = await getProfile(userId);

      // Only apply result if this is still the latest fetch
      if (profileFetchId.current !== fetchId) {
        console.log('[AuthContext] 📦 Ignoring stale profile fetch (fetchId:', fetchId, ')');
        clearTimeout(profileTimeout);
        return null;
      }

      console.log('[AuthContext] 📦 Profile fetch result:', data ? 'found' : 'not found');
      setProfile(data);
      return data;
    } catch (err) {
      console.error('[AuthContext] 📦 Profile fetch error:', err.message);
      if (profileFetchId.current === fetchId) {
        setProfile(null);
      }
      return null;
    } finally {
      clearTimeout(profileTimeout);
      if (profileFetchId.current === fetchId) {
        console.log('[AuthContext] 📦 Profile loading complete — profileLoading = false');
        setProfileLoading(false);
      }
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) {
      return loadProfile(user.id);
    }
    return null;
  }, [user, loadProfile]);

  // ── Auth initialization effect ───────────────────────────────────────
  useEffect(() => {
    // Guard: no supabase client → go straight to guest mode
    if (!supabase) {
      console.warn('[AuthContext] Supabase client not available — guest mode.');
      finishInit();
      return;
    }

    console.log('[AuthContext] 🔄 Auth initialization starting...');
    let isMounted = true;

    // ── Detect if this page load is an OAuth callback ──────────────────
    // Supabase OAuth returns with hash fragments (access_token) or 
    // query params (code) depending on the flow
    const hash = window.location.hash;
    const searchParams = new URLSearchParams(window.location.search);
    const isOAuthCallback =
      (hash && (hash.includes('access_token') || hash.includes('type=recovery'))) ||
      searchParams.has('code');

    // ── 1. getSession() — primary init path ────────────────────────────
    const initAuth = async () => {
      try {
        console.log('[AuthContext] Calling supabase.auth.getSession()...');
        const { data: { session }, error } = await supabase.auth.getSession();

        if (!isMounted) return;

        if (error) {
          console.error('[AuthContext] getSession error:', error.message);
          // Error path: still finish init (no session)
        }

        if (session?.user) {
          console.log('[AuthContext] ✅ Session found — user:', session.user.email);
          setUser(session.user);
          // Fire-and-forget: profile fetch does NOT block init
          loadProfile(session.user.id);
        } else {
          console.log('[AuthContext] ℹ️ No session — user is guest');
          setUser(null);
          setProfile(null);
        }
      } catch (err) {
        console.error('[AuthContext] getSession unexpected error:', err);
      } finally {
        if (isMounted) {
          console.log('[AuthContext] getSession resolved — calling finishInit()');
          finishInit();
        }
      }
    };

    initAuth();

    // ── 2. onAuthStateChange — handles ongoing auth events ─────────────
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!isMounted) return;

        console.log('[AuthContext] 🔔 Auth event:', event, '| User:', session?.user?.email ?? 'none');

        if (event === 'INITIAL_SESSION') {
          // Fallback: if getSession hasn't resolved yet, this will finish init
          console.log('[AuthContext] INITIAL_SESSION event — finishInit() as fallback');
          if (session?.user) {
            setUser(prev => prev ?? session.user);
            // Only fetch profile if we haven't already started one
            if (!profileFetchId.current) {
              loadProfile(session.user.id);
            }
            // If this is an OAuth callback, set justSignedIn
            if (isOAuthCallback) {
              console.log('[AuthContext] 🔑 OAuth callback detected on INITIAL_SESSION — setting justSignedIn');
              setJustSignedIn(true);
            }
          }
          finishInit();
        } else if (event === 'SIGNED_IN') {
          console.log('[AuthContext] SIGNED_IN — setting user and fetching profile');
          setUser(session.user);
          loadProfile(session.user.id);
          // Mark as just signed in — GuestRoute will handle the redirect
          console.log('[AuthContext] 🔑 SIGNED_IN event — setting justSignedIn = true');
          setJustSignedIn(true);
          finishInit();
        } else if (event === 'TOKEN_REFRESHED') {
          console.log('[AuthContext] TOKEN_REFRESHED — updating user reference');
          if (session?.user) {
            setUser(session.user);
          }
        } else if (event === 'SIGNED_OUT') {
          console.log('[AuthContext] SIGNED_OUT — clearing all auth state');
          setUser(null);
          setProfile(null);
          setProfileLoading(false);
          setJustSignedIn(false);
          profileFetchId.current++; // Cancel any in-flight profile fetches
          localStorage.removeItem('userProfile');
          window.__AUTH_PROFILE = null;
        }
      }
    );

    // ── 3. Safety timeout — absolute fallback ──────────────────────────
    const safetyTimer = setTimeout(() => {
      if (!initCompleted.current) {
        console.warn('[AuthContext] ⚠️ Safety timeout (3s) — forcing initialization complete');
        finishInit();
      }
    }, 3000);

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
      clearTimeout(safetyTimer);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Sign out ─────────────────────────────────────────────────────────
  const signOut = useCallback(async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('[AuthContext] Sign out error:', error.message);
      }
    }
  }, []);

  const value = {
    initializing,
    user,
    profile,
    profileLoading,
    justSignedIn,
    signOut,
    refreshProfile,
    clearJustSignedIn,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
