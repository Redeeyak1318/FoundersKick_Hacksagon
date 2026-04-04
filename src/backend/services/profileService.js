import { supabase } from '../../lib/supabase';

export async function getProfile(userId) {
  if (!supabase) {
    console.error('[profileService] Supabase client not available.');
    return null;
  }

  console.log('[profileService] Fetching profile for:', userId);

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('[profileService] getProfile error:', error.message, error.details, error.hint);
    return null;
  }

  console.log('[profileService] getProfile result:', data ? 'found' : 'not found');
  return data;
}


export async function upsertProfile(userId, profileData) {
  if (!supabase) {
    console.error('[profileService] Supabase client not available.');
    return { data: null, error: new Error('Supabase not available') };
  }

  console.log('[profileService] Upserting profile for:', userId);
  console.log('[profileService] Profile data:', JSON.stringify(profileData, null, 2));

  const { data, error } = await supabase
    .from('profiles')
    .upsert({
      id: userId,
      name: profileData.name,
      username: profileData.username,
      bio: profileData.bio,
      state: profileData.state,
      district: profileData.district,
      role: profileData.role,
      skills: profileData.skills,
      hashtags: profileData.hashtags,
    })
    .select()
    .single();

  if (error) {
    console.error('[profileService] upsertProfile error:', error.message, error.details, error.hint);
    return { data: null, error };
  }

  console.log('[profileService] Profile upserted successfully:', data.id);
  return { data, error: null };
}


export async function fetchCurrentUserProfile() {
  if (supabase) {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const dbProfile = await getProfile(session.user.id);

      return dbProfile || null;
    }
  }


  try {
    return JSON.parse(localStorage.getItem('userProfile') || 'null');
  } catch {
    return null;
  }
}
