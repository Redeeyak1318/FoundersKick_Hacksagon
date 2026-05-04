import { supabase } from '../../lib/supabase';

/**
 * Check if the current user has signed an NDA for a specific startup.
 * @param {string} userId
 * @param {string} startupId
 * @returns {Promise<boolean>}
 */
export async function hasSignedNda(userId, startupId) {
  if (!supabase || !userId || !startupId) return false;

  const { data, error } = await supabase
    .from('nda_agreements')
    .select('id')
    .eq('user_id', userId)
    .eq('startup_id', startupId)
    .maybeSingle();

  if (error) {
    console.error('[ndaService] hasSignedNda error:', error.message);
    return false;
  }

  return !!data;
}

/**
 * Sign (accept) an NDA for a startup.
 * The user must be a member of the startup (enforced by RLS).
 * @param {string} userId
 * @param {string} startupId
 * @returns {Promise<{data: object|null, error: object|null}>}
 */
export async function signNda(userId, startupId) {
  if (!supabase || !userId || !startupId) {
    return { data: null, error: new Error('Invalid parameters') };
  }

  const { data, error } = await supabase
    .from('nda_agreements')
    .insert({
      user_id: userId,
      startup_id: startupId,
    })
    .select()
    .single();

  if (error) {
    // 23505 = unique violation — already signed
    if (error.code === '23505') {
      console.log('[ndaService] NDA already signed for this startup');
      return { data: { already_signed: true }, error: null };
    }
    console.error('[ndaService] signNda error:', error.message);
    return { data: null, error };
  }

  console.log('[ndaService] NDA signed:', data.id);
  return { data, error: null };
}

/**
 * Get all NDA agreements for a startup (owner view).
 * @param {string} startupId
 * @returns {Promise<Array>}
 */
export async function getStartupNdas(startupId) {
  if (!supabase || !startupId) return [];

  const { data, error } = await supabase
    .from('nda_agreements')
    .select('*, profiles:user_id(name, username)')
    .eq('startup_id', startupId)
    .order('accepted_at', { ascending: false });

  if (error) {
    console.error('[ndaService] getStartupNdas error:', error.message);
    return [];
  }
  return data || [];
}
