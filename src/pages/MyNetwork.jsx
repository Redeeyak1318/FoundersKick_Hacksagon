import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../backend/auth/AuthContext';
import {
  getConnections,
  getSentConnectionRequests,
  getReceivedConnectionRequests,
  acceptConnectionRequest,
  rejectConnectionRequest,
  cancelConnectionRequest,
} from '../backend/services/connectionService';
import MatchBadge from '../components/MatchBadge';
import { calculateMatchScore } from '../utils/matchScore';

const MyNetwork = () => {
  const navigate = useNavigate();
  const { user, profile: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('connected');
  const [connections, setConnections] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [acceptingId, setAcceptingId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  // ── Fetch all network data ──────────────────────────────────────────
  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [conns, sent, received] = await Promise.all([
        getConnections(user.id),
        getSentConnectionRequests(user.id),
        getReceivedConnectionRequests(user.id),
      ]);
      setConnections(conns);
      setSentRequests(sent);
      setReceivedRequests(received);
    } catch (err) {
      console.error('[MyNetwork] fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAccept = async (req) => {
    setAcceptingId(req.id);
    const { error } = await acceptConnectionRequest(req.id);
    if (!error) {
      setTimeout(() => {
        setAcceptingId(null);
        fetchData();
      }, 600);
    } else {
      alert('Failed to accept: ' + error.message);
      setAcceptingId(null);
    }
  };

  const handleReject = async (req) => {
    setRejectingId(req.id);
    const { error } = await rejectConnectionRequest(req.id);
    if (!error) {
      setTimeout(() => {
        setReceivedRequests((prev) => prev.filter((r) => r.id !== req.id));
        setRejectingId(null);
      }, 500);
    } else {
      alert('Failed to reject: ' + error.message);
      setRejectingId(null);
    }
  };

  const handleCancel = async (req) => {
    setCancellingId(req.id);
    const { error } = await cancelConnectionRequest(req.id);
    if (!error) {
      setTimeout(() => {
        setSentRequests((prev) => prev.filter((r) => r.id !== req.id));
        setCancellingId(null);
      }, 500);
    } else {
      alert('Failed to cancel: ' + error.message);
      setCancellingId(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 pt-8 pb-20 animate-fade-in">

      {/* Header */}
      <div className="mb-10">
        <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-2">
          Your Circle
        </p>
        <h1 className="font-bebas text-5xl md:text-7xl tracking-tight leading-none" style={{ color: 'var(--text-primary)' }}>
          MY NETWORK
        </h1>
        <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-4" />
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 mb-8">
        {[
          { key: 'connected', label: 'Connected', icon: '🤝', count: connections.length },
          { key: 'requests', label: 'Requests', icon: '📬', count: receivedRequests.length + sentRequests.length },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`
              flex items-center gap-2 px-5 py-2.5 rounded-full border font-mono text-[10px] tracking-widest uppercase
              transition-all duration-300 cursor-pointer
              ${activeTab === tab.key
                ? 'border-red-600/60 bg-red-600/10 text-red-400 shadow-[0_0_20px_rgba(255,45,45,0.1)]'
                : ''
              }
            `}
            style={activeTab !== tab.key ? {
              borderColor: 'var(--border-primary)',
              color: 'var(--text-muted)',
            } : undefined}
          >
            <span className="text-sm">{tab.icon}</span>
            <span>{tab.label}</span>
            {tab.count > 0 && (
              <span className="ml-1 w-5 h-5 rounded-full bg-red-600/20 border border-red-600/40 flex items-center justify-center text-[9px] text-red-400">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center min-h-[30vh]">
          <div className="w-8 h-8 border border-red-600/40 flex items-center justify-center animate-pulse">
            <div className="w-4 h-4 bg-red-600/60" />
          </div>
        </div>
      )}

      {/* ── Connected Tab ──────────────────────────────────── */}
      {!loading && activeTab === 'connected' && (
        connections.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6" style={{ border: '1px solid var(--border-primary)' }}>
              <span className="text-2xl opacity-30">🤝</span>
            </div>
            <p className="font-mono text-sm mb-2" style={{ color: 'var(--text-muted)' }}>Start building your network 🤝</p>
            <p className="font-mono text-[10px] max-w-xs mb-8" style={{ color: 'var(--text-ghost)' }}>
              Connect with builders, founders, and creators who share your vision.
            </p>
            <button
              onClick={() => navigate('/dashboard/explore-network')}
              className="font-mono text-[10px] px-8 py-3 border border-red-600/40 rounded-full text-red-400/80 hover:border-red-500 hover:text-red-300 hover:shadow-[0_0_16px_rgba(255,45,45,0.15)] transition-all duration-300 uppercase tracking-widest cursor-pointer hover:scale-[1.03] active:scale-[0.97]"
            >
              🌐 Explore Network
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {connections.map((conn) => {
              const other = conn.otherProfile;
              if (!other) return null;
              const score = currentUser ? calculateMatchScore(currentUser, other) : 0;

              return (
                <div
                  key={conn.id}
                  onClick={() => navigate(`/dashboard/profile/${other.id}`)}
                  className="rounded-xl p-5 flex items-center justify-between transition-all duration-300 cursor-pointer group hover:scale-[1.01]"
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
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-full border border-red-600/30 bg-red-600/10 flex items-center justify-center shrink-0">
                      <span className="font-bebas text-sm text-red-400">
                        {other.name ? other.name.charAt(0).toUpperCase() : '?'}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-sm truncate group-hover:text-red-400 transition-colors" style={{ color: 'var(--text-tertiary)' }}>
                        {other.name}
                      </p>
                      <p className="font-mono text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {other.role}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-4">
                    {score > 0 && <MatchBadge score={score} />}
                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/chat/${other.id}`); }}
                      className="px-3 py-1 rounded-full border border-emerald-500/30 font-mono text-[9px] tracking-widest uppercase text-emerald-400/70 bg-emerald-500/10 hover:border-emerald-400 hover:text-emerald-300 hover:bg-emerald-600/15 hover:shadow-[0_0_12px_rgba(16,185,129,0.15)] transition-all duration-300 cursor-pointer"
                    >
                      💬 Chat
                    </button>
                    <span className="px-3 py-1 rounded-full border border-green-500/20 font-mono text-[9px] tracking-widest uppercase text-green-400/60 bg-green-500/10">
                      Connected
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* ── Requests Tab ──────────────────────────────────── */}
      {!loading && activeTab === 'requests' && (
        <div className="space-y-10">

          {/* Received Requests */}
          <div>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-sm">↓</span>
              <p className="font-mono text-[10px] tracking-[0.3em] uppercase" style={{ color: 'var(--text-muted)' }}>
                Received Requests
              </p>
            </div>

            {receivedRequests.length === 0 ? (
              <div className="rounded-xl p-6 text-center" style={{ border: '1px solid var(--border-secondary)', backgroundColor: 'var(--bg-surface)' }}>
                <p className="font-mono text-[11px]" style={{ color: 'var(--text-faint)' }}>No incoming requests yet — your network is growing 🌱</p>
              </div>
            ) : (
              <div className="space-y-3">
                {receivedRequests.map((req) => {
                  const requester = req.requester;
                  return (
                    <div
                      key={req.id}
                      className={`border rounded-xl p-5 flex items-center justify-between transition-all duration-500 ${
                        acceptingId === req.id
                          ? 'border-green-500/40 bg-green-600/[0.06] scale-[0.98]'
                          : rejectingId === req.id
                          ? 'border-red-500/30 bg-red-600/[0.04] opacity-60 scale-[0.98]'
                          : ''
                      }`}
                      style={!(acceptingId === req.id || rejectingId === req.id) ? {
                        borderColor: 'var(--border-primary)',
                        backgroundColor: 'var(--bg-surface)',
                      } : undefined}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-mono text-sm truncate" style={{ color: 'var(--text-tertiary)' }}>
                          {requester?.name || 'Unknown'}
                        </p>
                        <p className="font-mono text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>
                          {requester?.role || 'Builder'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-4">
                        {acceptingId === req.id ? (
                          <span className="font-mono text-[9px] px-4 py-1.5 border border-green-500/50 rounded-full text-green-400 bg-green-600/15 tracking-widest uppercase animate-pulse">
                            ✓ Accepted!
                          </span>
                        ) : rejectingId === req.id ? (
                          <span className="font-mono text-[9px] px-4 py-1.5 border border-red-500/40 rounded-full text-red-400/80 bg-red-600/10 tracking-widest uppercase animate-pulse">
                            Declined
                          </span>
                        ) : (
                          <>
                            <button
                              onClick={() => handleAccept(req)}
                              className="font-mono text-[9px] px-4 py-1.5 border border-green-500/40 rounded-full text-green-400/80 hover:border-green-400 hover:text-green-300 hover:shadow-[0_0_12px_rgba(34,197,94,0.15)] transition-all duration-300 uppercase tracking-widest cursor-pointer hover:scale-[1.05] active:scale-[0.95]"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => handleReject(req)}
                              className="font-mono text-[9px] px-4 py-1.5 border border-red-500/30 rounded-full text-red-400/60 hover:border-red-400 hover:text-red-300 transition-all duration-300 uppercase tracking-widest cursor-pointer hover:scale-[1.05] active:scale-[0.95]"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sent Requests */}
          <div>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-sm">↑</span>
              <p className="font-mono text-[10px] tracking-[0.3em] uppercase" style={{ color: 'var(--text-muted)' }}>
                Sent Requests
              </p>
            </div>

            {sentRequests.length === 0 ? (
              <div className="rounded-xl p-6 text-center" style={{ border: '1px solid var(--border-secondary)', backgroundColor: 'var(--bg-surface)' }}>
                <p className="font-mono text-[11px]" style={{ color: 'var(--text-faint)' }}>No outgoing requests yet — explore the network to connect 🌐</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sentRequests.map((req) => {
                  const addressee = req.addressee;
                  return (
                    <div
                      key={req.id}
                      className={`
                        border rounded-xl p-5 flex items-center justify-between transition-all duration-500
                        ${cancellingId === req.id
                          ? 'border-red-500/30 bg-red-600/[0.04] opacity-60 scale-[0.98]'
                          : ''
                        }
                      `}
                      style={cancellingId !== req.id ? {
                        borderColor: 'var(--border-primary)',
                        backgroundColor: 'var(--bg-surface)',
                      } : undefined}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-mono text-sm truncate" style={{ color: 'var(--text-tertiary)' }}>
                          {addressee?.name || 'Unknown'}
                        </p>
                        <p className="font-mono text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>
                          {addressee?.role || 'Builder'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-4">
                        {cancellingId === req.id ? (
                          <span className="px-3 py-1 rounded-full border border-red-500/40 font-mono text-[9px] tracking-widest uppercase text-red-400/80 bg-red-600/10 animate-pulse">
                            Cancelling...
                          </span>
                        ) : (
                          <>
                            <span className="px-3 py-1 rounded-full border border-amber-500/30 text-amber-400/70 bg-amber-500/10 font-mono text-[9px] tracking-widest uppercase">
                              Pending
                            </span>
                            <button
                              onClick={() => handleCancel(req)}
                              className="font-mono text-[9px] px-4 py-1.5 border rounded-full transition-all duration-300 uppercase tracking-widest cursor-pointer hover:scale-[1.03] active:scale-[0.95] hover:border-red-500/50 hover:text-red-400 hover:bg-red-600/10 hover:shadow-[0_0_12px_rgba(255,45,45,0.12)]"
                              style={{
                                borderColor: 'var(--border-primary)',
                                color: 'var(--text-muted)',
                              }}
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyNetwork;
