import { supabase } from '../../lib/supabase';

export async function getReceivedInvites(userId) {
  if (!supabase || !userId) return [];

  const { data, error } = await supabase
    .from('invites')
    .select(`
      *,
      startup:startup_id(id, name, tagline, stage, open_roles, is_public_solution),
      sender:sender_id(id, name, username)
    `)
    .eq('receiver_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[inviteService] getReceivedInvites error:', error.message);
    return [];
  }
  return data || [];
}

export async function getSentInvites(userId) {
  if (!supabase || !userId) return [];

  const { data, error } = await supabase
    .from('invites')
    .select(`
      *,
      startup:startup_id(id, name, tagline, stage, open_roles, is_public_solution),
      receiver:receiver_id(id, name, username)
    `)
    .eq('sender_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[inviteService] getSentInvites error:', error.message);
    return [];
  }
  return data || [];
}

export async function sendJoinRequest({ senderId, receiverId, startupId, role, message }) {
  if (!supabase) return { data: null, error: new Error('Not authenticated') };

  if (senderId === receiverId) {
    return { data: null, error: new Error('Cannot send request to yourself') };
  }

  const { data, error } = await supabase
    .from('invites')
    .insert({
      startup_id: startupId,
      sender_id: senderId,
      receiver_id: receiverId,
      role: role,
      message: message || null,
      type: 'join_request',
      status: 'PENDING',
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      return { data: null, error: new Error('You already have a pending request for this startup') };
    }
    console.error('[inviteService] sendJoinRequest error:', error.message);
    return { data: null, error };
  }

  console.log('[inviteService] Join request sent:', data.id);
  return { data, error: null };
}

export async function sendInvite({ senderId, receiverId, startupId, role }) {
  if (!supabase) return { data: null, error: new Error('Not authenticated') };

  if (senderId === receiverId) {
    return { data: null, error: new Error('Cannot invite yourself') };
  }

  const { data, error } = await supabase
    .from('invites')
    .insert({
      startup_id: startupId,
      sender_id: senderId,
      receiver_id: receiverId,
      role: role,
      type: 'invite',
      status: 'PENDING',
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      return { data: null, error: new Error('Invite already exists for this user and startup') };
    }
    console.error('[inviteService] sendInvite error:', error.message);
    return { data: null, error };
  }

  console.log('[inviteService] Invite sent:', data.id);
  return { data, error: null };
}

export async function acceptInvite(inviteId) {
  if (!supabase || !inviteId) {
    return { error: new Error('Invalid params') };
  }
  const { data: invite, error: updateError } = await supabase
    .from('invites')
    .update({ status: 'ACCEPTED' })
    .eq('id', inviteId)
    .select('*, startup:startup_id(id, name)')
    .single();

  if (updateError) {
    console.error('[inviteService] acceptInvite update error:', updateError.message);
    return { error: updateError };
  }

  const memberUserId = invite.type === 'join_request' ? invite.sender_id : invite.receiver_id;

  const { error: memberError } = await supabase
    .from('startup_members')
    .insert({
      startup_id: invite.startup_id,
      user_id: memberUserId,
      role: invite.role,
    });

  if (memberError) {
    if (memberError.code !== '23505') {
      console.error('[inviteService] acceptInvite member insert error:', memberError.message);
      return { error: memberError };
    }
  }

  console.log('[inviteService] Invite accepted:', inviteId, '→ member added');
  return { data: invite, error: null };
}

export async function rejectInvite(inviteId) {
  if (!supabase || !inviteId) {
    return { error: new Error('Invalid params') };
  }

  const { error } = await supabase
    .from('invites')
    .update({ status: 'REJECTED' })
    .eq('id', inviteId);

  if (error) {
    console.error('[inviteService] rejectInvite error:', error.message);
    return { error };
  }

  console.log('[inviteService] Invite rejected:', inviteId);
  return { error: null };
}

// ── Cancel a sent invite (only sender of PENDING invites) ───────────
export async function cancelInvite(inviteId) {
  if (!supabase || !inviteId) {
    return { error: new Error('Invalid params') };
  }

  const { error } = await supabase
    .from('invites')
    .delete()
    .eq('id', inviteId);

  if (error) {
    console.error('[inviteService] cancelInvite error:', error.message);
    return { error };
  }

  console.log('[inviteService] Invite cancelled:', inviteId);
  return { error: null };
}

// ── Check if user already has a pending request for a startup ───────
export async function hasPendingRequest(senderId, startupId) {
  if (!supabase || !senderId || !startupId) return false;

  const { data, error } = await supabase
    .from('invites')
    .select('id')
    .eq('sender_id', senderId)
    .eq('startup_id', startupId)
    .eq('status', 'PENDING')
    .maybeSingle();

  if (error) {
    console.error('[inviteService] hasPendingRequest error:', error.message);
    return false;
  }
  return !!data;
}
