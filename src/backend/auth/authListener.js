import { supabase } from '../../lib/supabase';
import { getProfile } from '../services/profileService';

async function handleAuthenticatedUser(user, session) {
  console.log('[AuthListener] Authenticated user detected:', user.id);
  console.log('[AuthListener] Email:', user.email);

  try {
    const profile = await getProfile(user.id);

    if (profile) {
      console.log('[AuthListener] Profile exists:', profile.id);

      localStorage.setItem('userProfile', JSON.stringify(profile));

      if (window.location.pathname === '/' || window.location.pathname === '/setup-profile') {
        window.location.replace('/dashboard');
      }
    } else {
      console.log('[AuthListener] Profile does not exist for this user in Supabase');
      if (window.location.pathname !== '/setup-profile') {
        window.location.replace('/setup-profile');
      }
    }
  } catch (err) {
    console.error('[AuthListener] Error handling profile check:', err.message);
  }
}

export function initAuthListener() {
  if (!supabase) {
    console.warn('[AuthListener] Supabase client not available — skipping listener.');
    return null;
  }


  supabase.auth.getSession().then(({ data: { session } }) => {
    if (session?.user) {
      handleAuthenticatedUser(session.user, session);
    }
  });

  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    (event, session) => {
      console.log('[AuthListener] Auth event:', event);

      if (
        (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') &&
        session?.user
      ) {
        handleAuthenticatedUser(session.user, session);
      }

      if (event === 'SIGNED_OUT') {
        console.log('[AuthListener] User signed out');
      }
    }
  );

  return subscription;
}
