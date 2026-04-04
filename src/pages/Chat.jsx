import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../backend/auth/AuthContext';
import { getProfileById } from '../backend/services/profileService';
import {
  sendMessage,
  fetchMessages,
  subscribeToMessages,
  unsubscribeChannel,
} from '../backend/services/messageService';

const formatTime = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
};

// Group messages by date
const groupByDate = (messages) => {
  const groups = [];
  let currentDate = null;

  for (const msg of messages) {
    const d = new Date(msg.created_at).toDateString();
    if (d !== currentDate) {
      currentDate = d;
      groups.push({ type: 'date', date: msg.created_at });
    }
    groups.push({ type: 'message', ...msg });
  }
  return groups;
};

const Chat = () => {
  const { id: otherUserId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [otherProfile, setOtherProfile] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom
  const scrollToBottom = useCallback((behavior = 'smooth') => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior });
    }, 50);
  }, []);

  // Load profile + messages
  useEffect(() => {
    if (!user || !otherUserId) return;

    let mounted = true;

    const init = async () => {
      setLoading(true);
      try {
        const [profile, msgs] = await Promise.all([
          getProfileById(otherUserId),
          fetchMessages(user.id, otherUserId),
        ]);

        if (!mounted) return;
        setOtherProfile(profile);
        setMessages(msgs);
        scrollToBottom('instant');
      } catch (err) {
        console.error('[Chat] init error:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    init();
    return () => { mounted = false; };
  }, [user, otherUserId, scrollToBottom]);

  // Real-time subscription
  useEffect(() => {
    if (!user || !otherUserId) return;

    const channel = subscribeToMessages(user.id, otherUserId, (newMsg) => {
      setMessages((prev) => {
        // Deduplicate by ID
        if (prev.some((m) => m.id === newMsg.id)) return prev;
        return [...prev, newMsg];
      });
      scrollToBottom();
    });

    return () => {
      if (channel) unsubscribeChannel(channel);
    };
  }, [user, otherUserId, scrollToBottom]);

  // Auto-scroll when messages change
  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom();
    }
  }, [messages.length, scrollToBottom]);

  const handleSend = async (e) => {
    e?.preventDefault();
    const text = newMessage.trim();
    if (!text || sending) return;

    setSending(true);
    setNewMessage('');

    // Optimistic update
    const optimisticMsg = {
      id: `temp-${Date.now()}`,
      sender_id: user.id,
      receiver_id: otherUserId,
      content: text,
      created_at: new Date().toISOString(),
      _optimistic: true,
    };
    setMessages((prev) => [...prev, optimisticMsg]);
    scrollToBottom();

    const { data, error } = await sendMessage(otherUserId, text);

    if (error) {
      console.error('[Chat] send error:', error);
      // Remove optimistic message on error
      setMessages((prev) => prev.filter((m) => m.id !== optimisticMsg.id));
    } else if (data) {
      // Replace optimistic with real message
      setMessages((prev) =>
        prev.map((m) => (m.id === optimisticMsg.id ? data : m))
      );
    }

    setSending(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const grouped = groupByDate(messages);

  // ── Loading ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-6 pt-12 pb-20 animate-fade-in">
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="w-8 h-8 border border-red-600/40 flex items-center justify-center animate-pulse">
            <div className="w-4 h-4 bg-red-600/60" />
          </div>
        </div>
      </div>
    );
  }

  if (!otherProfile) {
    return (
      <div className="max-w-3xl mx-auto px-6 pt-12 pb-20 animate-fade-in">
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
          <p className="font-mono text-sm text-[var(--text-muted)] mb-4">User not found</p>
          <button
            onClick={() => navigate('/dashboard/my-network')}
            className="font-mono text-[10px] px-6 py-2.5 border border-[var(--border-primary)] rounded-full text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:text-[var(--text-tertiary)] transition-all uppercase tracking-widest cursor-pointer"
          >
            ← Back to Network
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 pt-4 pb-4 animate-fade-in flex flex-col" style={{ height: 'calc(100vh - 73px)' }}>

      {/* ── Chat Header ──────────────────────────────────────────── */}
      <div
        className="flex items-center gap-4 px-4 py-3 rounded-xl mb-3 shrink-0"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-primary)',
        }}
      >
        <button
          onClick={() => navigate(-1)}
          className="font-mono text-[10px] text-[var(--text-muted)] hover:text-[var(--text-tertiary)] transition-colors uppercase tracking-widest cursor-pointer shrink-0"
        >
          ←
        </button>

        <div
          className="w-10 h-10 rounded-full border-2 border-red-600/40 bg-red-600/10 flex items-center justify-center shrink-0 cursor-pointer hover:border-red-500/70 transition-all"
          onClick={() => navigate(`/dashboard/profile/${otherUserId}`)}
        >
          <span className="font-bebas text-sm text-red-400">
            {otherProfile.name ? otherProfile.name.charAt(0).toUpperCase() : '?'}
          </span>
        </div>

        <div
          className="flex-1 min-w-0 cursor-pointer"
          onClick={() => navigate(`/dashboard/profile/${otherUserId}`)}
        >
          <p className="font-mono text-sm truncate" style={{ color: 'var(--text-primary)' }}>
            {otherProfile.name}
          </p>
          <p className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
            {otherProfile.role || 'Builder'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="font-mono text-[9px] tracking-wider uppercase" style={{ color: 'var(--text-ghost)' }}>
            Online
          </span>
        </div>
      </div>

      {/* ── Messages Area ────────────────────────────────────────── */}
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto px-2 md:px-4 py-4 space-y-1 custom-scroll"
        style={{
          scrollbarGutter: 'stable',
        }}
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-16">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6"
              style={{ border: '1px solid var(--border-primary)' }}
            >
              <span className="text-2xl opacity-30">💬</span>
            </div>
            <p className="font-mono text-sm mb-2" style={{ color: 'var(--text-muted)' }}>
              Start the conversation
            </p>
            <p className="font-mono text-[10px] max-w-xs" style={{ color: 'var(--text-ghost)' }}>
              Say hello to {otherProfile.name} and start building something together!
            </p>
          </div>
        ) : (
          grouped.map((item, i) => {
            if (item.type === 'date') {
              return (
                <div key={`date-${i}`} className="flex items-center justify-center py-4">
                  <span
                    className="font-mono text-[9px] tracking-widest uppercase px-4 py-1 rounded-full"
                    style={{
                      color: 'var(--text-ghost)',
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-secondary)',
                    }}
                  >
                    {formatDate(item.date)}
                  </span>
                </div>
              );
            }

            const isMe = item.sender_id === user.id;
            const isOptimistic = item._optimistic;

            return (
              <div
                key={item.id}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'} mb-1 group`}
              >
                <div
                  className={`
                    max-w-[75%] md:max-w-[65%] px-4 py-2.5 rounded-2xl font-mono text-[12px] leading-relaxed
                    transition-all duration-200
                    ${isMe
                      ? 'rounded-br-md'
                      : 'rounded-bl-md'
                    }
                    ${isOptimistic ? 'opacity-70' : ''}
                  `}
                  style={{
                    backgroundColor: isMe
                      ? 'rgba(var(--accent-red-rgb), 0.12)'
                      : 'var(--bg-surface)',
                    border: `1px solid ${isMe
                      ? 'rgba(var(--accent-red-rgb), 0.25)'
                      : 'var(--border-primary)'
                    }`,
                    color: 'var(--text-secondary)',
                  }}
                >
                  <p className="whitespace-pre-wrap break-words">{item.content}</p>
                  <p
                    className="text-[9px] mt-1.5 text-right tracking-wider"
                    style={{ color: 'var(--text-ghost)' }}
                  >
                    {formatTime(item.created_at)}
                    {isMe && !isOptimistic && (
                      <span className="ml-1.5">✓</span>
                    )}
                    {isOptimistic && (
                      <span className="ml-1.5 animate-pulse">⏳</span>
                    )}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* ── Input Area ───────────────────────────────────────────── */}
      <form
        onSubmit={handleSend}
        className="shrink-0 flex items-end gap-3 px-2 md:px-4 py-3 rounded-xl mt-2"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-primary)',
        }}
      >
        <textarea
          ref={inputRef}
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          rows={1}
          className="flex-1 bg-transparent border-none outline-none resize-none font-mono text-[12px] max-h-24 py-1"
          style={{
            color: 'var(--text-primary)',
          }}
        />
        <button
          type="submit"
          disabled={!newMessage.trim() || sending}
          className={`
            shrink-0 w-9 h-9 rounded-full flex items-center justify-center
            transition-all duration-300 cursor-pointer
            ${newMessage.trim() && !sending
              ? 'bg-red-600/20 border border-red-500/50 text-red-400 hover:bg-red-600/30 hover:shadow-[0_0_16px_rgba(255,45,45,0.2)] hover:scale-105 active:scale-95'
              : 'border border-[var(--border-primary)] text-[var(--text-ghost)] cursor-not-allowed'
            }
          `}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </form>
    </div>
  );
};

export default Chat;
