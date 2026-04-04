import { supabase } from '../../lib/supabase';

export async function getProfile(userId) {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('[profileService] getProfile error:', error.message);
    return null;
  }

  return data;
}

export async function createProfile(user) {
  if (!supabase) return null;

  const meta = user.user_metadata ?? {};

  const { data, error } = await supabase
    .from('profiles')
    .insert({
      id: user.id,
      name: meta.full_name ?? meta.name ?? '',
      avatar: meta.avatar_url ?? '',
    })
    .select()
    .single();

  if (error) {
    console.error('[profileService] createProfile error:', error.message);
    return null;
  }

  console.log('[profileService] Profile created for', user.id);
  return data;
}


export async function ensureProfile(user) {
  const existing = await getProfile(user.id);

  if (existing) {
    return existing;
  }

  return createProfile(user);
}

export async function fetchCurrentUserProfile() {
  if (supabase) {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const dbProfile = await getProfile(session.user.id);
      if (dbProfile) {
        localStorage.setItem('userProfile', JSON.stringify(dbProfile));
        return dbProfile;
      }
    }
  }


  try {
    return JSON.parse(localStorage.getItem('userProfile') || 'null');
  } catch {
    return null;
  }
}
