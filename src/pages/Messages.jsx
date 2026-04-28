import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../backend/auth/AuthContext';
import { getConversationList } from '../backend/services/messageService';
import { getProfileById } from '../backend/services/profileService';

const Messages = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchConversations = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    try {
      const convList = await getConversationList(user.id);

      // Enrich with profile data
      const enriched = await Promise.all(
        convList.map(async (conv) => {
          const profile = await getProfileById(conv.userId);
          return { ...conv, profile };
        })
      );

      setConversations(enriched.filter((c) => c.profile));
    } catch (err) {
      console.error('[Messages] fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now - d;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return d.toLocaleDateString([], { weekday: 'short' });
    } else {
      return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 pt-8 pb-20 animate-fade-in">

      {/* Header */}
      <div className="mb-10">
        <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Conversations</p>
        <h1 className="text-2xl tracking-tight" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>
          Messages
        </h1>
        <div className="h-px mt-4" style={{ backgroundColor: 'var(--border-primary)' }} />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center min-h-[30vh]">
          <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: 'var(--border-secondary)', borderTopColor: 'var(--accent)' }} />
        </div>
      )}

      {/* Empty */}
      {!loading && conversations.length === 0 && (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
          <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>No conversations yet</p>
          <p className="text-xs max-w-xs mb-6" style={{ color: 'var(--text-secondary)' }}>
            Connect with builders and start messaging to collaborate on ideas.
          </p>
          <button
            onClick={() => navigate('/dashboard/my-network')}
            className="text-sm font-medium px-6 py-2.5 rounded-lg border transition-all"
            style={{ borderColor: 'var(--border-primary)', color: 'var(--text-secondary)' }}
          >
            My Network
          </button>
        </div>
      )}

      {/* Conversation List */}
      {!loading && conversations.length > 0 && (
        <div className="space-y-2">
          {conversations.map((conv) => (
            <div
              key={conv.userId}
              onClick={() => navigate(`/dashboard/chat/${conv.userId}`)}
              className="rounded-xl p-4 flex items-center gap-4 transition-all duration-300 cursor-pointer group"
              style={{
                backgroundColor: 'var(--card-bg)',
                border: '1px solid var(--border-primary)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-hover)';
                e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-primary)';
                e.currentTarget.style.backgroundColor = 'var(--card-bg)';
              }}
            >
              {/* Avatar */}
              <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--bg-surface-active)', border: '1px solid var(--border-primary)' }}>
                <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {conv.profile.name ? conv.profile.name.charAt(0).toUpperCase() : '?'}
                </span>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold truncate transition-colors" style={{ color: 'var(--text-primary)' }}>
                    {conv.profile.name}
                  </p>
                  <span className="font-mono text-[9px] tracking-wider shrink-0" style={{ color: 'var(--text-muted)' }}>
                    {formatTime(conv.lastMessageAt)}
                  </span>
                </div>
                <p className="text-[11px] mt-1 truncate" style={{ color: 'var(--text-secondary)' }}>
                  {conv.isFromMe && (
                    <span className="mr-1 font-medium" style={{ color: 'var(--text-muted)' }}>You:</span>
                  )}
                  {conv.lastMessage}
                </p>
              </div>

              {/* Arrow */}
              <span className="text-[12px] transition-colors shrink-0" style={{ color: 'var(--text-secondary)' }}>
                →
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Messages;
