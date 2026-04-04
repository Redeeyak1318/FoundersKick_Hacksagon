import { supabase } from '../../lib/supabase';

export async function getProfile(userId) {
  if (!supabase) {
    console.error('[profileService] Supabase client not available.');
    return null;
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('[profileService] getProfile error:', error.message, error.details, error.hint);
    return null;
  }

  return data;
}

// ── Get all profiles (for network browsing) ──────────────────────────
export async function getAllProfiles(excludeUserId = null) {
  if (!supabase) return [];

  let query = supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (excludeUserId) {
    query = query.neq('id', excludeUserId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[profileService] getAllProfiles error:', error.message);
    return [];
  }
  return data || [];
}

// ── Search profiles (server-side: text + filters) ────────────────────
export async function searchProfiles({ query = '', state = '', district = '', skills = [] } = {}) {
  if (!supabase) return [];

  let qb = supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (query.trim()) {
    const q = `%${query.trim()}%`;
    qb = qb.or(`name.ilike.${q},username.ilike.${q}`);
  }

  if (state) {
    qb = qb.eq('state', state);
  }

  if (district) {
    qb = qb.eq('district', district);
  }

  if (skills.length > 0) {
    qb = qb.contains('skills', skills);
  }

  const { data, error } = await qb;

  if (error) {
    console.error('[profileService] searchProfiles error:', error.message);
    return [];
  }
  return data || [];
}

// ── Get profile by ID (public view) ──────────────────────────────────
export async function getProfileById(profileId) {
  if (!supabase || !profileId) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', profileId)
    .maybeSingle();

  if (error) {
    console.error('[profileService] getProfileById error:', error.message);
    return null;
  }
  return data;
}

export async function upsertProfile(userId, profileData) {
  if (!supabase) {
    console.error('[profileService] Supabase client not available.');
    return { data: null, error: new Error('Supabase not available') };
  }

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

// ── Strict Update Profile (Authenticated User Only) ──────────────────
export async function updateProfile(profileData) {
  if (!supabase) {
    return { data: null, error: new Error('Supabase client not available.') };
  }

  // 1. MUST use authenticated user
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    console.error('[profileService] updateProfile: User not authenticated', authError);
    return { data: null, error: new Error('User not authenticated') };
  }

  // 2. MUST update only the logged-in user's profile using .update() with .eq("id", user.id)
  const { data, error } = await supabase
    .from('profiles')
    .update({
      name: profileData.name,
      username: profileData.username,
      bio: profileData.bio,
      state: profileData.state,
      district: profileData.district,
      role: profileData.role,
      skills: profileData.skills,
      hashtags: profileData.hashtags,
    })
    .eq('id', user.id)
    .select()
    .single();

  if (error) {
    console.error('[profileService] updateProfile error:', error.message);
    return { data: null, error };
  }

  console.log('[profileService] Profile updated successfully:', data.id);
  return { data, error: null };
}
