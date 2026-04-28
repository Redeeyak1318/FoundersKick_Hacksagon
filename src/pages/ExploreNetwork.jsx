import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../backend/auth/AuthContext';
import { getAllProfiles } from '../backend/services/profileService';
import { sendConnectionRequest, getSentConnectionRequests, getConnections } from '../backend/services/connectionService';
import MatchBadge from '../components/MatchBadge';
import RecommendedProfiles from '../components/RecommendedProfiles';
import { calculateMatchScore } from '../utils/matchScore';

const ExploreNetwork = () => {
  const navigate = useNavigate();
  const { user, profile: currentUser } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connectedIds, setConnectedIds] = useState(new Set());
  const [sendingId, setSendingId] = useState(null);

  // ── Fetch profiles + existing connection statuses ─────────────────
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const allProfiles = await getAllProfiles(user?.id);
      setProfiles(allProfiles);

      if (user) {
        const [sentReqs, connections] = await Promise.all([
          getSentConnectionRequests(user.id),
          getConnections(user.id),
        ]);
        const ids = new Set([
          ...sentReqs.map((r) => r.addressee_id),
          ...connections.map((c) => c.otherProfile?.id).filter(Boolean),
        ]);
        setConnectedIds(ids);
      }
    } catch (err) {
      console.error('[ExploreNetwork] fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── Send connection request ───────────────────────────────────────
  const handleConnect = async (e, targetUser) => {
    e.stopPropagation();
    if (!user || connectedIds.has(targetUser.id)) return;

    setSendingId(targetUser.id);

    const { error } = await sendConnectionRequest(user.id, targetUser.id);
    if (!error) {
      setTimeout(() => {
        setConnectedIds((prev) => new Set([...prev, targetUser.id]));
        setSendingId(null);
      }, 600);
    } else {
      alert(error.message);
      setSendingId(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 pt-8 pb-20 animate-fade-in">

      {/* Header */}
      <div className="mb-10">
        <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Discover People</p>
        <h1 className="text-2xl tracking-tight" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>
          Explore Network
        </h1>
        <div className="h-px mt-4" style={{ backgroundColor: 'var(--border-primary)' }} />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center min-h-[30vh]">
          <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: 'var(--border-secondary)', borderTopColor: 'var(--accent)' }} />
        </div>
      )}

      {!loading && (
        <>
          <p className="font-mono text-[10px] mb-6 tracking-wider font-medium" style={{ color: 'var(--text-secondary)' }}>
            {profiles.length} {profiles.length === 1 ? 'person' : 'people'} in the ecosystem
          </p>

          {/* AI Recommendations */}
          <RecommendedProfiles limit={5} compact />

          {/* Divider */}
          <div className="flex items-center gap-4 mt-10 mb-6">
            <div className="h-px flex-1" style={{ background: 'linear-gradient(to right, transparent, var(--border-secondary), transparent)' }} />
            <span className="font-mono text-[8px] tracking-[0.4em] uppercase font-semibold" style={{ color: 'var(--text-secondary)' }}>
              All People
            </span>
            <div className="h-px flex-1" style={{ background: 'linear-gradient(to right, transparent, var(--border-secondary), transparent)' }} />
          </div>

          {/* Profile Grid */}
          {profiles.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[30vh] text-center">
              <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>No one else is here yet</p>
              <p className="text-xs max-w-xs" style={{ color: 'var(--text-secondary)' }}>
                Invite fellow founders and builders to grow the ecosystem.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {profiles.map((p) => {
                const alreadySent = connectedIds.has(p.id);
                const matchScore = currentUser ? calculateMatchScore(currentUser, p) : 0;

                return (
                  <div
                    key={p.id}
                    onClick={() => navigate(`/dashboard/profile/${p.id}`)}
                    className="rounded-2xl p-6 transition-all duration-300 group cursor-pointer"
                    style={{
                      backgroundColor: 'var(--card-bg)',
                      border: '1px solid var(--border-primary)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--border-hover)';
                      e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)';
                      e.currentTarget.style.boxShadow = 'var(--shadow-card)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--border-primary)';
                      e.currentTarget.style.backgroundColor = 'var(--card-bg)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    {/* Name + Connect */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-semibold tracking-wide truncate" style={{ color: 'var(--text-primary)' }}>
                          {p.name || 'Unnamed'}
                        </h3>
                        <p className="font-mono text-[10px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                          @{p.username || 'user'}
                        </p>
                      </div>

                      {user && (
                        sendingId === p.id ? (
                          <span className="shrink-0 ml-3 font-mono text-[9px] tracking-widest uppercase text-green-400/80 border border-green-500/40 bg-green-600/10 px-3 py-1.5 rounded-full animate-pulse shadow-[0_0_12px_rgba(34,197,94,0.15)]">
                            ✓ Sending...
                          </span>
                        ) : alreadySent ? (
                          <span className="shrink-0 ml-3 font-mono text-[9px] tracking-widest uppercase text-green-400/60 border border-green-500/20 px-3 py-1.5 rounded-full">
                            ✓ Sent
                          </span>
                        ) : (
                          <button
                            onClick={(e) => handleConnect(e, p)}
                            className="shrink-0 ml-3 text-xs px-4 py-1.5 border rounded-full transition-all duration-200 cursor-pointer"
                            style={{ borderColor: 'var(--border-primary)', color: 'var(--text-muted)' }}
                          >
                            Connect
                          </button>
                        )
                      )}
                    </div>

                    {/* Role */}
                    <p className="font-mono text-[11px] mb-3" style={{ color: 'var(--text-secondary)' }}>
                      {p.role || 'Builder'}
                    </p>

                    {/* Skills */}
                    {p.skills && p.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {p.skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-3 py-1 rounded-full font-mono text-[9px] tracking-wider uppercase"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              border: '1px solid var(--border-primary)',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Match Score */}
                    {matchScore > 0 && (
                      <div className="pt-2" style={{ borderTop: '1px solid var(--border-secondary)' }}>
                        <MatchBadge score={matchScore} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ExploreNetwork;
