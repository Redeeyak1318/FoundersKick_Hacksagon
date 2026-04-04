import { supabase } from '../../lib/supabase';

// ── Get all connections (accepted) for a user ────────────────────────
export async function getConnections(userId) {
  if (!supabase || !userId) return [];

  const { data, error } = await supabase
    .from('connections')
    .select(`
      *,
      requester:requester_id(id, name, username, role, skills, hashtags, state, district, bio),
      addressee:addressee_id(id, name, username, role, skills, hashtags, state, district, bio)
    `)
    .eq('status', 'ACCEPTED')
    .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`)
    .order('connected_at', { ascending: false });

  if (error) {
    console.error('[connectionService] getConnections error:', error.message);
    return [];
  }

  // Normalize: return the "other" person for each connection
  return (data || []).map((conn) => {
    const otherProfile = conn.requester_id === userId ? conn.addressee : conn.requester;
    return {
      ...conn,
      otherProfile,
    };
  });
}

// ── Get sent connection requests ─────────────────────────────────────
export async function getSentConnectionRequests(userId) {
  if (!supabase || !userId) return [];

  const { data, error } = await supabase
    .from('connections')
    .select(`
      *,
      addressee:addressee_id(id, name, username, role, skills, hashtags)
    `)
    .eq('requester_id', userId)
    .eq('status', 'PENDING')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[connectionService] getSentConnectionRequests error:', error.message);
    return [];
  }
  return data || [];
}

// ── Get received connection requests ─────────────────────────────────
export async function getReceivedConnectionRequests(userId) {
  if (!supabase || !userId) return [];

  const { data, error } = await supabase
    .from('connections')
    .select(`
      *,
      requester:requester_id(id, name, username, role, skills, hashtags)
    `)
    .eq('addressee_id', userId)
    .eq('status', 'PENDING')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[connectionService] getReceivedConnectionRequests error:', error.message);
    return [];
  }
  return data || [];
}

// ── Send a connection request ────────────────────────────────────────
export async function sendConnectionRequest(requesterId, addresseeId) {
  if (!supabase || !requesterId || !addresseeId) {
    return { data: null, error: new Error('Invalid params') };
  }

  if (requesterId === addresseeId) {
    return { data: null, error: new Error('Cannot connect with yourself') };
  }

  const { data, error } = await supabase
    .from('connections')
    .insert({
      requester_id: requesterId,
      addressee_id: addresseeId,
      status: 'PENDING',
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      return { data: null, error: new Error('Connection request already exists') };
    }
    console.error('[connectionService] sendConnectionRequest error:', error.message);
    return { data: null, error };
  }

  console.log('[connectionService] Connection request sent:', data.id);
  return { data, error: null };
}

// ── Accept a connection request ──────────────────────────────────────
export async function acceptConnectionRequest(connectionId) {
  if (!supabase || !connectionId) {
    return { error: new Error('Invalid params') };
  }

  const { data, error } = await supabase
    .from('connections')
    .update({ status: 'ACCEPTED', connected_at: new Date().toISOString() })
    .eq('id', connectionId)
    .select()
    .single();

  if (error) {
    console.error('[connectionService] acceptConnectionRequest error:', error.message);
    return { error };
  }

  console.log('[connectionService] Connection accepted:', connectionId);
  return { data, error: null };
}

// ── Reject a connection request ──────────────────────────────────────
export async function rejectConnectionRequest(connectionId) {
  if (!supabase || !connectionId) {
    return { error: new Error('Invalid params') };
  }

  const { error } = await supabase
    .from('connections')
    .update({ status: 'REJECTED' })
    .eq('id', connectionId);

  if (error) {
    console.error('[connectionService] rejectConnectionRequest error:', error.message);
    return { error };
  }

  console.log('[connectionService] Connection rejected:', connectionId);
  return { error: null };
}

// ── Cancel a sent connection request ─────────────────────────────────
export async function cancelConnectionRequest(connectionId) {
  if (!supabase || !connectionId) {
    return { error: new Error('Invalid params') };
  }

  const { error } = await supabase
    .from('connections')
    .delete()
    .eq('id', connectionId);

  if (error) {
    console.error('[connectionService] cancelConnectionRequest error:', error.message);
    return { error };
  }

  console.log('[connectionService] Connection request cancelled:', connectionId);
  return { error: null };
}

// ── Check connection status between two users ────────────────────────
export async function getConnectionStatus(userId, otherUserId) {
  if (!supabase || !userId || !otherUserId) return null;

  const { data, error } = await supabase
    .from('connections')
    .select('id, status, requester_id, addressee_id')
    .or(`and(requester_id.eq.${userId},addressee_id.eq.${otherUserId}),and(requester_id.eq.${otherUserId},addressee_id.eq.${userId})`)
    .maybeSingle();

  if (error) {
    console.error('[connectionService] getConnectionStatus error:', error.message);
    return null;
  }
  return data;
}
