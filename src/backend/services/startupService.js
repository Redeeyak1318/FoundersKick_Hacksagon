import { supabase } from '../../lib/supabase';

export async function getMyStartups(userId) {
  if (!supabase || !userId) return [];

  const { data, error } = await supabase
    .from('startups')
    .select('*, startup_members(id, user_id, role, joined_at, profiles:user_id(name, username))')
    .eq('owner_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[startupService] getMyStartups error:', error.message);
    return [];
  }
  return data || [];
}

export async function getAllStartups() {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('startups')
    .select('*, profiles:owner_id(name, username)')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[startupService] getAllStartups error:', error.message);
    return [];
  }
  return data || [];
}

// ── Search startups (server-side: text + filters) ────────────────────
export async function searchStartups({ query = '', state = '', stage = '' } = {}) {
  if (!supabase) return [];

  let qb = supabase
    .from('startups')
    .select('*, profiles:owner_id(name, username)')
    .order('created_at', { ascending: false });

  if (query.trim()) {
    const q = `%${query.trim()}%`;
    qb = qb.or(`name.ilike.${q},tagline.ilike.${q}`);
  }

  if (state) {
    qb = qb.eq('location_state', state);
  }

  if (stage) {
    qb = qb.eq('stage', stage);
  }

  const { data, error } = await qb;

  if (error) {
    console.error('[startupService] searchStartups error:', error.message);
    return [];
  }
  return data || [];
}

export async function getStartupById(startupId) {
  if (!supabase || !startupId) return null;

  const { data, error } = await supabase
    .from('startups')
    .select('*, profiles:owner_id(name, username), startup_members(id, user_id, role, joined_at, profiles:user_id(name, username))')
    .eq('id', startupId)
    .maybeSingle();

  if (error) {
    console.error('[startupService] getStartupById error:', error.message);
    return null;
  }
  return data;
}

export async function createStartup(userId, startupData) {
  if (!supabase || !userId) {
    return { data: null, error: new Error('Not authenticated') };
  }

  const { data, error } = await supabase
    .from('startups')
    .insert({
      owner_id: userId,
      name: startupData.name,
      tagline: startupData.tagline,
      description: startupData.description,
      problem: startupData.problem,
      stage: startupData.stage,
      role: startupData.role,
      reason: startupData.reason,
      market: startupData.market,
      solution: startupData.solution,
      is_public_solution: startupData.isPublicSolution ?? true,
      open_roles: startupData.openRoles || [],
      location_state: startupData.locationState,
      location_district: startupData.locationDistrict,
      contact_email: startupData.contactEmail,
      contact_phone: startupData.contactPhone,
      contact_instagram: startupData.contactInstagram,
      contact_linkedin: startupData.contactLinkedin,
      contact_facebook: startupData.contactFacebook,
    })
    .select()
    .single();

  if (error) {
    console.error('[startupService] createStartup error:', error.message);
    return { data: null, error };
  }

  console.log('[startupService] Startup created:', data.id);
  return { data, error: null };
}

export async function updateStartup(startupId, updates) {
  if (!supabase || !startupId) {
    return { data: null, error: new Error('Invalid params') };
  }

  const payload = {};
  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.tagline !== undefined) payload.tagline = updates.tagline;
  if (updates.description !== undefined) payload.description = updates.description;
  if (updates.problem !== undefined) payload.problem = updates.problem;
  if (updates.stage !== undefined) payload.stage = updates.stage;
  if (updates.role !== undefined) payload.role = updates.role;
  if (updates.reason !== undefined) payload.reason = updates.reason;
  if (updates.market !== undefined) payload.market = updates.market;
  if (updates.solution !== undefined) payload.solution = updates.solution;
  if (updates.isPublicSolution !== undefined) payload.is_public_solution = updates.isPublicSolution;
  if (updates.openRoles !== undefined) payload.open_roles = updates.openRoles;
  if (updates.locationState !== undefined) payload.location_state = updates.locationState;
  if (updates.locationDistrict !== undefined) payload.location_district = updates.locationDistrict;
  if (updates.contactEmail !== undefined) payload.contact_email = updates.contactEmail;
  if (updates.contactPhone !== undefined) payload.contact_phone = updates.contactPhone;
  if (updates.contactInstagram !== undefined) payload.contact_instagram = updates.contactInstagram;
  if (updates.contactLinkedin !== undefined) payload.contact_linkedin = updates.contactLinkedin;
  if (updates.contactFacebook !== undefined) payload.contact_facebook = updates.contactFacebook;

  const { data, error } = await supabase
    .from('startups')
    .update(payload)
    .eq('id', startupId)
    .select()
    .single();

  if (error) {
    console.error('[startupService] updateStartup error:', error.message);
    return { data: null, error };
  }

  console.log('[startupService] Startup updated:', data.id);
  return { data, error: null };
}

export async function deleteStartup(startupId) {
  if (!supabase || !startupId) {
    return { error: new Error('Invalid params') };
  }

  const { error } = await supabase
    .from('startups')
    .delete()
    .eq('id', startupId);

  if (error) {
    console.error('[startupService] deleteStartup error:', error.message);
    return { error };
  }

  console.log('[startupService] Startup deleted:', startupId);
  return { error: null };
}

// ── Toggle Solution Visibility ───────────────────────────────────────
export async function toggleStartupVisibility(startupId, isPublicSolution) {
  if (!supabase || !startupId) {
    return { data: null, error: new Error('Invalid params') };
  }

  const { data, error } = await supabase
    .from('startups')
    .update({ is_public_solution: isPublicSolution })
    .eq('id', startupId)
    .select()
    .single();

  if (error) {
    console.error('[startupService] toggleVisibility error:', error.message);
    return { data: null, error };
  }

  console.log('[startupService] Visibility toggled:', data.id, '→', isPublicSolution ? 'public' : 'private');
  return { data, error: null };
}
