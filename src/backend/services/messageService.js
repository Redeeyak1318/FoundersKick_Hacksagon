import { supabase } from '../../lib/supabase';

/**
 * Send a message from current user to another user.
 */
export async function sendMessage(receiverId, content) {
  if (!supabase) return { data: null, error: new Error('Supabase not available') };

  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) return { data: null, error: new Error('Not authenticated') };

  const { data, error } = await supabase
    .from('messages')
    .insert({
      sender_id: user.id,
      receiver_id: receiverId,
      content: content.trim(),
    })
    .select()
    .single();

  return { data, error };
}

/**
 * Fetch the full chat history between two users, ordered by time ascending.
 */
export async function fetchMessages(userId, otherUserId) {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .or(
      `and(sender_id.eq.${userId},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${userId})`
    )
    .order('created_at', { ascending: true });

  if (error) {
    console.error('[messageService] fetchMessages error:', error.message);
    return [];
  }

  return data || [];
}

/**
 * Subscribe to real-time message inserts on the messages table.
 * Returns the channel so the caller can clean it up.
 */
export function subscribeToMessages(userId, otherUserId, onNewMessage) {
  if (!supabase) return null;

  const channel = supabase
    .channel(`chat-${[userId, otherUserId].sort().join('-')}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
      },
      (payload) => {
        const msg = payload.new;
        // Only add messages that belong to this conversation
        const isRelevant =
          (msg.sender_id === userId && msg.receiver_id === otherUserId) ||
          (msg.sender_id === otherUserId && msg.receiver_id === userId);

        if (isRelevant) {
          onNewMessage(msg);
        }
      }
    )
    .subscribe();

  return channel;
}

/**
 * Unsubscribe from a realtime channel.
 */
export function unsubscribeChannel(channel) {
  if (supabase && channel) {
    supabase.removeChannel(channel);
  }
}

/**
 * Fetch the list of users the current user has exchanged messages with,
 * along with last message preview.
 */
export async function getConversationList(userId) {
  if (!supabase || !userId) return [];

  // Fetch all messages involving this user, ordered by newest first
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[messageService] getConversationList error:', error.message);
    return [];
  }

  if (!data || data.length === 0) return [];

  // Group by the other user and keep the latest message
  const convMap = new Map();
  for (const msg of data) {
    const otherId = msg.sender_id === userId ? msg.receiver_id : msg.sender_id;
    if (!convMap.has(otherId)) {
      convMap.set(otherId, {
        userId: otherId,
        lastMessage: msg.content,
        lastMessageAt: msg.created_at,
        isFromMe: msg.sender_id === userId,
      });
    }
  }

  return Array.from(convMap.values());
}
