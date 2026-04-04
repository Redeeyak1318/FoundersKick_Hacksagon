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
        <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-2">
          Conversations
        </p>
        <h1 className="font-bebas text-5xl md:text-7xl tracking-tight leading-none" style={{ color: 'var(--text-primary)' }}>
          MESSAGES
        </h1>
        <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-4" />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center min-h-[30vh]">
          <div className="w-8 h-8 border border-red-600/40 flex items-center justify-center animate-pulse">
            <div className="w-4 h-4 bg-red-600/60" />
          </div>
        </div>
      )}

      {/* Empty */}
      {!loading && conversations.length === 0 && (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6"
            style={{ border: '1px solid var(--border-primary)' }}
          >
            <span className="text-2xl opacity-30">💬</span>
          </div>
          <p className="font-mono text-sm mb-2" style={{ color: 'var(--text-muted)' }}>
            No conversations yet
          </p>
          <p className="font-mono text-[10px] max-w-xs mb-8" style={{ color: 'var(--text-ghost)' }}>
            Connect with builders and start messaging to collaborate on ideas.
          </p>
          <button
            onClick={() => navigate('/dashboard/my-network')}
            className="font-mono text-[10px] px-8 py-3 border border-red-600/40 rounded-full text-red-400/80 hover:border-red-500 hover:text-red-300 hover:shadow-[0_0_16px_rgba(255,45,45,0.15)] transition-all duration-300 uppercase tracking-widest cursor-pointer hover:scale-[1.03] active:scale-[0.97]"
          >
            🤝 My Network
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
              className="rounded-xl p-4 flex items-center gap-4 transition-all duration-300 cursor-pointer group hover:scale-[1.01]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-primary)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-hover)';
                e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-primary)';
                e.currentTarget.style.backgroundColor = 'var(--bg-surface)';
              }}
            >
              {/* Avatar */}
              <div className="w-11 h-11 rounded-full border-2 border-red-600/30 bg-red-600/10 flex items-center justify-center shrink-0">
                <span className="font-bebas text-base text-red-400">
                  {conv.profile.name ? conv.profile.name.charAt(0).toUpperCase() : '?'}
                </span>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-sm truncate group-hover:text-red-400 transition-colors" style={{ color: 'var(--text-tertiary)' }}>
                    {conv.profile.name}
                  </p>
                  <span className="font-mono text-[9px] tracking-wider shrink-0" style={{ color: 'var(--text-ghost)' }}>
                    {formatTime(conv.lastMessageAt)}
                  </span>
                </div>
                <p className="font-mono text-[10px] mt-1 truncate" style={{ color: 'var(--text-muted)' }}>
                  {conv.isFromMe && (
                    <span className="mr-1" style={{ color: 'var(--text-ghost)' }}>You:</span>
                  )}
                  {conv.lastMessage}
                </p>
              </div>

              {/* Arrow */}
              <span className="font-mono text-[10px] text-[var(--text-ghost)] group-hover:text-red-400/60 transition-colors shrink-0">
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
