import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { sendAIMessage, SYSTEM_PROMPTS, QUICK_ACTIONS } from '../backend/services/aiService';
import { getMyStartups } from '../backend/services/startupService';

const PERSONAS = {
  technical: {
    id: 'technical',
    title: 'Technical Co-Founder',
    shortName: 'Tech CTO',
    icon: '⚡',
    accentClass: 'ai-persona-tech',
    tagline: 'Architecture, stack, and scalability',
    avatarEmoji: '🧑‍💻',
  },
  marketing: {
    id: 'marketing',
    title: 'Marketing Co-Founder',
    shortName: 'Growth CMO',
    icon: '🚀',
    accentClass: 'ai-persona-marketing',
    tagline: 'Growth, branding, and user acquisition',
    avatarEmoji: '📣',
  },
};

const AICoFounder = () => {
  const { profile } = useOutletContext();
  const navigate = useNavigate();

  // ── State ──────────────────────────────────────────────
  const [activePersona, setActivePersona] = useState('technical');
  const [chatHistories, setChatHistories] = useState({
    technical: [],
    marketing: [],
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [startups, setStartups] = useState([]);
  const [selectedStartup, setSelectedStartup] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const textareaRef = useRef(null);

  const persona = PERSONAS[activePersona];
  const messages = chatHistories[activePersona];

  // ── Load user's startups for context ───────────────────
  useEffect(() => {
    if (!profile) return;
    (async () => {
      const data = await getMyStartups(profile.id);
      setStartups(data);
      if (data.length > 0) setSelectedStartup(data[0]);
    })();
  }, [profile]);

  // ── Auto-scroll to newest message ─────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ── Focus input on persona switch ─────────────────────
  useEffect(() => {
    textareaRef.current?.focus();
  }, [activePersona]);

  // ── Auto-resize textarea ──────────────────────────────
  const handleInputChange = (e) => {
    setInput(e.target.value);
    const ta = e.target;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 150) + 'px';
  };

  // ── Send message ──────────────────────────────────────
  const handleSend = useCallback(async (overrideMessage) => {
    const text = overrideMessage || input.trim();
    if (!text || isLoading) return;

    const userMsg = { role: 'user', content: text };
    const updatedHistory = [...chatHistories[activePersona], userMsg];

    setChatHistories(prev => ({
      ...prev,
      [activePersona]: updatedHistory,
    }));
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    setIsLoading(true);

    try {
      const startupContext = selectedStartup ? {
        name: selectedStartup.name,
        description: selectedStartup.description || selectedStartup.tagline,
        stage: selectedStartup.stage,
        market: selectedStartup.market,
        problem: selectedStartup.problem,
      } : null;

      const reply = await sendAIMessage({
        systemPrompt: SYSTEM_PROMPTS[activePersona],
        messages: updatedHistory.map(m => ({ role: m.role, content: m.content })),
        startupContext,
      });

      setChatHistories(prev => ({
        ...prev,
        [activePersona]: [...prev[activePersona], { role: 'assistant', content: reply }],
      }));
    } catch (err) {
      console.error('[AICoFounder] Error:', err);
      setChatHistories(prev => ({
        ...prev,
        [activePersona]: [...prev[activePersona], {
          role: 'assistant',
          content: `I apologize, but I encountered an issue: ${err.message}. Please try again.`,
          isError: true,
        }],
      }));
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, activePersona, chatHistories, selectedStartup]);

  // ── Keyboard shortcut: Enter to send, Shift+Enter for newline ──
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ── Render a single message ───────────────────────────
  const renderMessage = (msg, idx) => {
    const isUser = msg.role === 'user';
    return (
      <div
        key={idx}
        className={`ai-message ${isUser ? 'ai-message-user' : 'ai-message-assistant'} ${msg.isError ? 'ai-message-error' : ''}`}
      >
        {!isUser && (
          <div className="ai-message-avatar">
            <span>{persona.avatarEmoji}</span>
          </div>
        )}
        <div className={`ai-message-bubble ${isUser ? 'ai-bubble-user' : 'ai-bubble-assistant'}`}>
          <div className="ai-message-content">
            {formatAIText(msg.content)}
          </div>
        </div>
        {isUser && (
          <div className="ai-message-avatar ai-avatar-user">
            <span>{profile?.name ? profile.name.charAt(0).toUpperCase() : 'U'}</span>
          </div>
        )}
      </div>
    );
  };

  // ── Quick actions for current persona ─────────────────
  const quickActions = QUICK_ACTIONS[activePersona];

  return (
    <div className="ai-cofunder-root">
      {/* ── LEFT SIDEBAR ───────────────────────────────────── */}
      <aside className={`ai-sidebar ${sidebarCollapsed ? 'ai-sidebar-collapsed' : ''}`}>
        <div className="ai-sidebar-header">
          <button
            className="ai-back-btn"
            onClick={() => navigate('/dashboard')}
            title="Back to Dashboard"
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          {!sidebarCollapsed && (
            <span className="ai-sidebar-title">AI Co-Founders</span>
          )}
          <button
            className="ai-collapse-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? 'Expand' : 'Collapse'}
          >
            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d={sidebarCollapsed ? "M9 5l7 7-7 7" : "M15 19l-7-7 7-7"} />
            </svg>
          </button>
        </div>

        {/* PERSONA CARDS */}
        <div className="ai-persona-list">
          {Object.values(PERSONAS).map((p) => {
            const isActive = activePersona === p.id;
            const msgCount = chatHistories[p.id].length;
            return (
              <button
                key={p.id}
                className={`ai-persona-card ${p.accentClass} ${isActive ? 'ai-persona-active' : ''}`}
                onClick={() => setActivePersona(p.id)}
              >
                <div className="ai-persona-icon">{p.avatarEmoji}</div>
                {!sidebarCollapsed && (
                  <div className="ai-persona-info">
                    <span className="ai-persona-name">{p.title}</span>
                    <span className="ai-persona-tag">{p.tagline}</span>
                    {msgCount > 0 && (
                      <span className="ai-persona-badge">{msgCount} msg{msgCount !== 1 ? 's' : ''}</span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* STARTUP CONTEXT SELECTOR */}
        {!sidebarCollapsed && startups.length > 0 && (
          <div className="ai-context-section">
            <p className="ai-context-label">Startup Context</p>
            <select
              className="ai-context-select"
              value={selectedStartup?.id || ''}
              onChange={(e) => {
                const s = startups.find(st => st.id === e.target.value);
                setSelectedStartup(s || null);
              }}
            >
              {startups.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            {selectedStartup && (
              <div className="ai-context-preview">
                <span className="ai-context-stage">{selectedStartup.stage || 'No stage'}</span>
                <p className="ai-context-desc">
                  {selectedStartup.tagline || selectedStartup.description?.slice(0, 80) || 'No description'}
                </p>
              </div>
            )}
          </div>
        )}

        {/* ACTIVE INDICATOR */}
        {!sidebarCollapsed && (
          <div className="ai-sidebar-footer">
            <div className="ai-status-indicator">
              <span className="ai-status-dot" />
              <span className="ai-status-text">AI Active</span>
            </div>
          </div>
        )}
      </aside>

      {/* ── MAIN CHAT AREA ─────────────────────────────────── */}
      <main className="ai-main">
        {/* CHAT HEADER */}
        <div className={`ai-chat-header ${persona.accentClass}`}>
          <div className="ai-chat-header-left">
            <span className="ai-chat-avatar">{persona.avatarEmoji}</span>
            <div>
              <h2 className="ai-chat-persona-name">{persona.title}</h2>
              <p className="ai-chat-persona-tag">{persona.tagline}</p>
            </div>
          </div>
          <div className="ai-chat-header-right">
            {selectedStartup && (
              <span className="ai-header-context">
                <span className="ai-header-context-icon">📦</span>
                {selectedStartup.name}
              </span>
            )}
          </div>
        </div>

        {/* MESSAGES AREA */}
        <div className="ai-messages-area custom-scroll">
          {messages.length === 0 ? (
            <div className="ai-empty-state">
              <div className="ai-empty-icon">{persona.avatarEmoji}</div>
              <h3 className="ai-empty-title">
                Meet your {persona.title}
              </h3>
              <p className="ai-empty-subtitle">
                {activePersona === 'technical'
                  ? "I'm here to help you make smart technical decisions. Ask me about architecture, tech stacks, APIs, or scaling strategies."
                  : "I'm here to help you grow your startup. Ask me about branding, user acquisition, go-to-market strategies, or growth hacking."
                }
              </p>

              {/* QUICK ACTIONS */}
              <div className="ai-quick-actions">
                {quickActions.map((action, i) => (
                  <button
                    key={i}
                    className="ai-quick-action-btn"
                    onClick={() => handleSend(action.prompt)}
                  >
                    <span className="ai-qa-icon">{action.icon}</span>
                    <span className="ai-qa-label">{action.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map(renderMessage)}
              {isLoading && (
                <div className="ai-message ai-message-assistant">
                  <div className="ai-message-avatar">
                    <span>{persona.avatarEmoji}</span>
                  </div>
                  <div className="ai-message-bubble ai-bubble-assistant">
                    <div className="ai-typing-indicator">
                      <span /><span /><span />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* QUICK ACTIONS BAR (when messages exist) */}
        {messages.length > 0 && (
          <div className="ai-quick-bar">
            {quickActions.map((action, i) => (
              <button
                key={i}
                className="ai-quick-bar-btn"
                onClick={() => handleSend(action.prompt)}
                disabled={isLoading}
              >
                {action.icon} {action.label}
              </button>
            ))}
          </div>
        )}

        {/* INPUT AREA */}
        <div className="ai-input-area">
          <div className="ai-input-wrapper">
            <textarea
              ref={textareaRef}
              className="ai-input"
              placeholder={`Ask your ${persona.shortName} anything...`}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              rows={1}
              disabled={isLoading}
            />
            <button
              className={`ai-send-btn ${input.trim() ? 'ai-send-active' : ''}`}
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
            >
              <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          <p className="ai-input-hint">
            Press Enter to send, Shift+Enter for new line
          </p>
        </div>
      </main>
    </div>
  );
};

// ── Text Formatting Helper ────────────────────────────────
function formatAIText(text) {
  if (!text) return null;

  // Split by double newline for paragraphs
  const blocks = text.split(/\n\n+/);

  return blocks.map((block, i) => {
    // Check for headers (##, ###, etc.)
    const headerMatch = block.match(/^(#{1,4})\s+(.+)/);
    if (headerMatch) {
      const level = headerMatch[1].length;
      const content = headerMatch[2];
      if (level === 1) return <h3 key={i} className="ai-text-h1">{content}</h3>;
      if (level === 2) return <h4 key={i} className="ai-text-h2">{content}</h4>;
      return <h5 key={i} className="ai-text-h3">{content}</h5>;
    }

    // Check for code blocks
    if (block.startsWith('```')) {
      const code = block.replace(/```[\w]*\n?/, '').replace(/```$/, '');
      return <pre key={i} className="ai-code-block"><code>{code}</code></pre>;
    }

    // Check for bullet lists
    const lines = block.split('\n');
    const isList = lines.every(l => /^[\s]*[-*•]\s/.test(l) || l.trim() === '');
    if (isList && lines.some(l => l.trim())) {
      return (
        <ul key={i} className="ai-text-list">
          {lines.filter(l => l.trim()).map((line, j) => (
            <li key={j}>{formatInlineText(line.replace(/^[\s]*[-*•]\s+/, ''))}</li>
          ))}
        </ul>
      );
    }

    // Check for numbered lists
    const isNumbered = lines.every(l => /^[\s]*\d+[\.\)]\s/.test(l) || l.trim() === '');
    if (isNumbered && lines.some(l => l.trim())) {
      return (
        <ol key={i} className="ai-text-list ai-text-ol">
          {lines.filter(l => l.trim()).map((line, j) => (
            <li key={j}>{formatInlineText(line.replace(/^[\s]*\d+[\.\)]\s+/, ''))}</li>
          ))}
        </ol>
      );
    }

    // Regular paragraph
    return <p key={i} className="ai-text-p">{formatInlineText(block)}</p>;
  });
}

function formatInlineText(text) {
  // Bold: **text**
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={i} className="ai-inline-code">{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

export default AICoFounder;
