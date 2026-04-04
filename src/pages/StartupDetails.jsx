import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../backend/auth/AuthContext';
import { getStartupById } from '../backend/services/startupService';
import { sendJoinRequest, hasPendingRequest, cancelInvite, getSentInvites } from '../backend/services/inviteService';
import Chip from '../components/Chip';
import MatchBadge from '../components/MatchBadge';
import { calculateStartupMatchScore } from '../utils/matchScore';

const JOIN_ROLES = ['Co-Founder', 'Developer', 'Designer', 'Marketing', 'Sales'];

const STAGE_COLORS = {
  'Idea': 'border-purple-500/40 text-purple-400 bg-purple-500/10',
  'Validation': 'border-blue-500/40 text-blue-400 bg-blue-500/10',
  'MVP': 'border-amber-500/40 text-amber-400 bg-amber-500/10',
  'Early Traction': 'border-green-500/40 text-green-400 bg-green-500/10',
  'Growth': 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10',
};

const DetailRow = ({ label, value, children }) => {
  if (!value && !children) return null;
  return (
    <div className="space-y-1.5">
      <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)]">
        {label}
      </p>
      {children || (
        <p className="font-mono text-sm text-[var(--text-tertiary)] leading-relaxed">
          {value}
        </p>
      )}
    </div>
  );
};

const StartupDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [startup, setStartup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinRole, setJoinRole] = useState('');
  const [customJoinRole, setCustomJoinRole] = useState('');
  const [joinSent, setJoinSent] = useState(false);
  const [pendingInviteId, setPendingInviteId] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [justJoined, setJustJoined] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { profile: currentUser } = useAuth();

  // â”€â”€ Fetch startup from Supabase â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  useEffect(() => {
    const fetchStartup = async () => {
      setLoading(true);
      const data = await getStartupById(id);
      setStartup(data);
      setLoading(false);
    };
    fetchStartup();
  }, [id]);

  // â”€â”€ Check if user already has a pending request â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  useEffect(() => {
    const checkPending = async () => {
      if (!user || !id) return;
      const sent = await getSentInvites(user.id);
      const pending = sent.find(r => r.startup_id === id && r.status === 'PENDING');
      if (pending) {
        setJoinSent(true);
        setPendingInviteId(pending.id);
      }
    };
    checkPending();
  }, [user, id]);

  // â”€â”€ Submit join request â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleJoinSubmit = async () => {
    const role = joinRole.trim();
    if (!role || !user || !startup) return;

    setSubmitting(true);

    const { data, error } = await sendJoinRequest({
      senderId: user.id,
      receiverId: startup.owner_id,
      startupId: startup.id,
      role,
    });

    setSubmitting(false);

    if (error) {
      alert(error.message);
      return;
    }

    setJoinSent(true);
    setPendingInviteId(data.id);
    setJustJoined(true);
    setShowJoinModal(false);
    setJoinRole('');
    setCustomJoinRole('');
    setTimeout(() => setJustJoined(false), 1200);
  };

  // â”€â”€ Cancel request â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleCancelRequest = async () => {
    if (!pendingInviteId) return;
    setCancelling(true);

    const { error } = await cancelInvite(pendingInviteId);
    if (!error) {
      setTimeout(() => {
        setJoinSent(false);
        setPendingInviteId(null);
        setCancelling(false);
      }, 600);
    } else {
      alert('Failed to cancel: ' + error.message);
      setCancelling(false);
    }
  };

  // â”€â”€ Loading state â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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

  if (!startup) {
    return (
      <div className="max-w-3xl mx-auto px-6 pt-12 pb-20 animate-fade-in">
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
          <p className="font-mono text-sm text-[var(--text-muted)] mb-4">Startup not found</p>
          <button
            onClick={() => navigate('/dashboard/explore')}
            className="font-mono text-[10px] px-6 py-2.5 border border-[var(--border-primary)] rounded-full text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:text-[var(--text-tertiary)] transition-all uppercase tracking-widest cursor-pointer"
          >
            â† Back to Explore
          </button>
        </div>
      </div>
    );
  }

  const stageStyle = STAGE_COLORS[startup.stage] || 'border-[var(--border-hover)] text-[var(--text-tertiary)] bg-[var(--bg-surface)]';
  const isOwner = user && startup.owner_id === user.id;
  const matchScore = (!isOwner && currentUser) ? calculateStartupMatchScore(currentUser, startup) : 0;

  return (
    <div className="max-w-3xl mx-auto px-6 pt-8 pb-20 animate-fade-in">

      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="font-mono text-[10px] text-[var(--text-muted)] hover:text-[var(--text-tertiary)] transition-colors uppercase tracking-widest mb-8 cursor-pointer"
      >
        â† Back
      </button>

      {/* Header */}
      <div className="mb-10">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-2">
              Startup Profile
            </p>
            <h1 className="font-bebas text-5xl md:text-7xl tracking-tight leading-none">
              {startup.name.toUpperCase()}
            </h1>
            <p className="font-mono text-sm text-[var(--text-muted)] mt-2">
              {startup.tagline}
            </p>
          </div>
          <span className={`shrink-0 px-4 py-1.5 rounded-full border font-mono text-[9px] tracking-widest uppercase ${stageStyle}`}>
            {startup.stage}
          </span>
        </div>
        <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-6" />
      </div>

      {/* Match Score */}
      {matchScore > 0 && (
        <div className="mb-8">
          <MatchBadge score={matchScore} variant="banner" />
        </div>
      )}

      {/* Details */}
      <div className="border border-[var(--border-primary)] rounded-2xl bg-[var(--bg-surface)] backdrop-blur-sm p-8 md:p-10 space-y-8">
        <DetailRow label="Description" value={startup.description} />
        <DetailRow label="Problem Statement" value={startup.problem} />
        <DetailRow label="Creator Role" value={startup.role} />
        <DetailRow label="Target Market" value={startup.market} />
        <DetailRow label="Reason" value={startup.reason} />
        <DetailRow label="Owner">
          <span
            onClick={() => navigate(`/dashboard/profile/${startup.owner_id}`)}
            className="font-mono text-sm text-red-400/80 hover:text-red-400 transition-colors cursor-pointer underline decoration-red-400/20 hover:decoration-red-400/60"
          >
            {startup.profiles?.name || 'Unknown'}
          </span>
        </DetailRow>

        {/* Solution */}
        <div className="space-y-1.5">
          <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)]">Solution</p>
          {startup.is_public_solution && startup.solution ? (
            <div className="bg-[var(--bg-surface)] border border-[var(--border-secondary)] rounded-xl px-5 py-4">
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-green-500/60 mb-2">ðŸŒ Public</p>
              <p className="font-mono text-sm text-[var(--text-tertiary)] leading-relaxed">{startup.solution}</p>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-5 py-4 bg-[var(--bg-surface)] border border-[var(--border-secondary)] rounded-xl">
              <span className="text-amber-400/60 text-sm">ðŸ”’</span>
              <span className="font-mono text-[10px] text-amber-400/50 tracking-wider uppercase">Hidden by founder</span>
            </div>
          )}
        </div>
      </div>

      {/* Team Members */}
      {startup.startup_members && startup.startup_members.length > 0 && (
        <div className="mt-6 border border-[var(--border-primary)] rounded-2xl bg-[var(--bg-surface)] p-6 md:p-8">
          <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] mb-4">
            Team ({startup.startup_members.length})
          </p>
          <div className="space-y-3">
            {startup.startup_members.map((member) => (
              <div key={member.id} className="flex items-center gap-3 py-1.5">
                <div className="w-8 h-8 rounded-full border border-green-500/30 bg-green-500/10 flex items-center justify-center shrink-0">
                  <span className="font-mono text-[10px] text-green-400">
                    {member.profiles?.name ? member.profiles.name.charAt(0).toUpperCase() : '?'}
                  </span>
                </div>
                <div>
                  <span className="font-mono text-[11px] text-[var(--text-tertiary)]">{member.profiles?.name || 'Unknown'}</span>
                  <span className="font-mono text-[9px] text-[var(--text-faint)] ml-2">â€¢ {member.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer Actions */}
      <div className="flex items-center justify-between mt-6 px-2">
        <div className="flex items-center gap-4">
          {startup.created_at && (
            <p className="font-mono text-[9px] text-[var(--text-ghost)] tracking-wider">
              Launched {new Date(startup.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          )}
          {isOwner && (
            <span className="font-mono text-[9px] tracking-widest uppercase text-red-500/50 border border-red-500/20 px-3 py-1 rounded-full">
              Your Startup
            </span>
          )}
        </div>

        {!isOwner && user && (
          cancelling ? (
            <span className="font-mono text-[10px] px-6 py-2.5 border border-red-500/50 rounded-full text-red-400 bg-red-600/15 shadow-[0_0_20px_rgba(255,45,45,0.18)] uppercase tracking-widest animate-pulse">
              âœ• Cancelled
            </span>
          ) : joinSent ? (
            <button
              onClick={handleCancelRequest}
              className={`
                font-mono text-[10px] px-6 py-2.5 border rounded-full uppercase tracking-widest cursor-pointer group
                transition-all duration-500 ease-out
                ${justJoined
                  ? 'border-green-500/50 text-green-400/90 bg-green-600/10 shadow-[0_0_20px_rgba(34,197,94,0.18)]'
                  : 'border-amber-500/40 text-amber-400/80 hover:border-red-500/60 hover:text-red-400 hover:bg-red-600/10 hover:shadow-[0_0_16px_rgba(255,45,45,0.12)]'
                }
              `}
            >
              <span className="group-hover:hidden">âœ“ Request Sent</span>
              <span className="hidden group-hover:inline">âœ• Cancel Request</span>
            </button>
          ) : (
            <button
              onClick={() => setShowJoinModal(true)}
              className="font-mono text-[10px] px-6 py-2.5 border border-red-600/50 rounded-full text-red-400 hover:bg-red-600/10 hover:shadow-[0_0_20px_rgba(255,45,45,0.15)] transition-all duration-300 uppercase tracking-widest cursor-pointer hover:scale-[1.03] active:scale-[0.97]"
            >
              ðŸ¤ Join Startup
            </button>
          )
        )}
      </div>

      {/* Join Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-[var(--bg-overlay)] backdrop-blur-sm" onClick={() => setShowJoinModal(false)} />
          <div className="relative z-10 w-full max-w-md border border-[var(--border-primary)] rounded-2xl bg-[var(--bg-secondary)] p-8 space-y-6 animate-fade-in">
            <div>
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-red-500/70 mb-1">Join Request</p>
              <h2 className="font-bebas text-3xl tracking-tight">
                JOIN {startup.name.toUpperCase()}
              </h2>
            </div>

            <div className="h-px bg-[var(--bg-surface)]" />

            <div className="space-y-3">
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)]">
                Select Role <span className="text-red-500 ml-1">*</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {JOIN_ROLES.map((r) => (
                  <Chip key={r} label={r} selected={joinRole === r} onClick={() => { setJoinRole(r); setCustomJoinRole(''); }} />
                ))}
              </div>
              <input
                type="text"
                value={customJoinRole}
                onChange={(e) => { setCustomJoinRole(e.target.value); setJoinRole(e.target.value); }}
                placeholder="Or type a custom role..."
                className="w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-red-600/50 transition-all duration-300"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setShowJoinModal(false)}
                className="font-mono text-[10px] px-5 py-2.5 border border-[var(--border-primary)] rounded-full text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:text-[var(--text-tertiary)] transition-all uppercase tracking-widest cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={!joinRole.trim() || submitting}
                onClick={handleJoinSubmit}
                className={`font-mono text-[10px] px-6 py-2.5 rounded-full uppercase tracking-widest transition-all duration-300 cursor-pointer ${
                  joinRole.trim() && !submitting
                    ? 'border border-red-600 bg-red-600/10 text-red-400 hover:bg-red-600/20 hover:shadow-[0_0_24px_rgba(255,45,45,0.15)]'
                    : 'border border-[var(--border-primary)] text-[var(--text-faint)] cursor-not-allowed'
                }`}
              >
                {submitting ? 'â³ Sending...' : 'Send Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StartupDetails;
