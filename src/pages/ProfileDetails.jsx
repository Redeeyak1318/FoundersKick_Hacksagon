import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../backend/auth/AuthContext';
import { getProfileById } from '../backend/services/profileService';
import { getMyStartups } from '../backend/services/startupService';
import { sendConnectionRequest, getConnectionStatus, cancelConnectionRequest } from '../backend/services/connectionService';
import { sendInvite, getSentInvites } from '../backend/services/inviteService';
import Chip from '../components/Chip';
import MatchBadge from '../components/MatchBadge';
import { calculateMatchScore } from '../utils/matchScore';

const INVITE_ROLES = ['Co-Founder', 'Developer', 'Designer', 'Marketing', 'Sales'];

const InfoRow = ({ label, value }) => (
  <div className="flex flex-col gap-1">
    <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)]">{label}</span>
    <span className="font-mono text-sm text-[var(--text-secondary)]">{value || 'â€”'}</span>
  </div>
);

const ProfileDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile: authProfile } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isOwnProfile, setIsOwnProfile] = useState(false);

  // Connection state
  const [connectionStatus, setConnectionStatus] = useState(null); // null | { id, status, ... }
  const [sendingConnect, setSendingConnect] = useState(false);
  const [cancellingConnect, setCancellingConnect] = useState(false);

  // Invite modal state
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [myStartups, setMyStartups] = useState([]);
  const [selectedStartup, setSelectedStartup] = useState(null);
  const [inviteRole, setInviteRole] = useState('');
  const [customInviteRole, setCustomInviteRole] = useState('');
  const [customRoleInput, setCustomRoleInput] = useState('');
  const [inviteSent, setInviteSent] = useState(false);
  const [justInvited, setJustInvited] = useState(false);
  const [submittingInvite, setSubmittingInvite] = useState(false);

  // â”€â”€ Fetch profile + connection status + startups â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const fetchData = useCallback(async () => {
    setLoading(true);

    // Check own profile
    if (user && (id === 'me' || id === user.id)) {
      setProfile(authProfile);
      setIsOwnProfile(true);
      setLoading(false);
      return;
    }

    try {
      // Fetch the target profile from Supabase
      const profileData = await getProfileById(id);
      setProfile(profileData);
      setIsOwnProfile(false);

      if (user && id) {
        // Check connection status
        const connStatus = await getConnectionStatus(user.id, id);
        setConnectionStatus(connStatus);

        // Load my startups for invite modal
        const startups = await getMyStartups(user.id);
        setMyStartups(startups);

        // Check if invite already sent to this user
        const sentInvites = await getSentInvites(user.id);
        const hasInvite = sentInvites.some(
          (inv) => inv.type === 'invite' && inv.receiver_id === id && inv.status === 'PENDING'
        );
        if (hasInvite) setInviteSent(true);
      }
    } catch (err) {
      console.error('[ProfileDetails] fetch error:', err);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [id, user, authProfile]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // â”€â”€ Send connection request â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleConnect = async () => {
    if (!user || !profile || isOwnProfile) return;

    setSendingConnect(true);
    const { data, error } = await sendConnectionRequest(user.id, profile.id);

    if (!error && data) {
      setTimeout(() => {
        setConnectionStatus(data);
        setSendingConnect(false);
      }, 600);
    } else {
      alert(error?.message || 'Failed to send request');
      setSendingConnect(false);
    }
  };

  // â”€â”€ Cancel connection request â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleCancelConnect = async () => {
    if (!connectionStatus?.id) return;
    setCancellingConnect(true);
    const { error } = await cancelConnectionRequest(connectionStatus.id);
    if (!error) {
      setTimeout(() => {
        setConnectionStatus(null);
        setCancellingConnect(false);
      }, 600);
    } else {
      alert('Failed to cancel: ' + error.message);
      setCancellingConnect(false);
    }
  };

  // â”€â”€ Send startup invite â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleInviteSubmit = async () => {
    const role = inviteRole.trim();
    if (!role || !selectedStartup || !profile || !user) return;

    setSubmittingInvite(true);

    const { error } = await sendInvite({
      senderId: user.id,
      receiverId: profile.id,
      startupId: selectedStartup.id,
      role,
    });

    setSubmittingInvite(false);

    if (error) {
      alert(error.message);
      return;
    }

    setInviteSent(true);
    setJustInvited(true);
    setShowInviteModal(false);
    setSelectedStartup(null);
    setInviteRole('');
    setCustomInviteRole('');
    setCustomRoleInput('');
    setTimeout(() => setJustInvited(false), 1200);
  };

  const matchScore = (!isOwnProfile && authProfile && profile)
    ? calculateMatchScore(authProfile, profile)
    : 0;

  // â”€â”€ Connection UI helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const isConnected = connectionStatus?.status === 'ACCEPTED';
  const isPendingSent = connectionStatus?.status === 'PENDING' && connectionStatus?.requester_id === user?.id;
  const isPendingReceived = connectionStatus?.status === 'PENDING' && connectionStatus?.addressee_id === user?.id;

  // â”€â”€ Loading â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto px-6 pt-12 pb-20 animate-fade-in">
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
          <p className="font-mono text-sm text-[var(--text-muted)] mb-4">Profile not found</p>
          <button
            onClick={() => navigate('/dashboard/explore-network')}
            className="font-mono text-[10px] px-6 py-2.5 border border-[var(--border-primary)] rounded-full text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:text-[var(--text-tertiary)] transition-all uppercase tracking-widest cursor-pointer"
          >
            â† Back to Network
          </button>
        </div>
      </div>
    );
  }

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
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-2">
              User Profile
            </p>
            <h1 className="font-bebas text-5xl md:text-7xl tracking-tight leading-none">
              {profile.name?.toUpperCase() || 'UNKNOWN'}
            </h1>
            <p className="font-mono text-sm text-red-400/80 tracking-wider mt-2">
              @{profile.username}
            </p>
          </div>

          {isOwnProfile && (
            <span className="shrink-0 font-mono text-[9px] tracking-widest uppercase text-red-500/50 border border-red-500/20 px-3 py-1.5 rounded-full mt-2">
              You
            </span>
          )}
        </div>
        <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-6" />
      </div>

      {/* Match Score Banner */}
      {matchScore > 0 && (
        <div className="mb-8">
          <MatchBadge score={matchScore} variant="banner" />
        </div>
      )}

      {/* Profile Card */}
      <div className="border border-[var(--border-primary)] rounded-2xl bg-[var(--bg-surface)] backdrop-blur-sm p-8 md:p-10 space-y-8">

        {/* Avatar + Name + Bio */}
        <div className="flex items-start gap-6">
          <div className="w-20 h-20 rounded-full border-2 border-red-600/40 bg-red-600/10 flex items-center justify-center shrink-0">
            <span className="font-bebas text-3xl text-red-500">
              {profile.name ? profile.name.charAt(0).toUpperCase() : '?'}
            </span>
          </div>
          <div className="flex-1">
            <h2 className="font-bebas text-3xl tracking-wide">{profile.name}</h2>
            {profile.bio && (
              <p className="font-mono text-xs text-[var(--text-muted)] mt-2 leading-relaxed max-w-md">
                {profile.bio}
              </p>
            )}
          </div>
        </div>

        <div className="h-px bg-[var(--bg-surface)]" />

        {/* Info Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          <InfoRow label="Role" value={profile.role} />
          <InfoRow label="State" value={profile.state} />
          <InfoRow label="District" value={profile.district} />
        </div>

        <div className="h-px bg-[var(--bg-surface)]" />

        {/* Skills */}
        {profile.skills && profile.skills.length > 0 && (
          <div>
            <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] mb-3">Skills</p>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <Chip key={skill} label={skill} selected />
              ))}
            </div>
          </div>
        )}

        {/* Hashtags */}
        {profile.hashtags && profile.hashtags.length > 0 && (
          <div>
            <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] mb-3">Hashtags</p>
            <div className="flex flex-wrap gap-2">
              {profile.hashtags.map((tag) => (
                <Chip key={tag} label={`#${tag}`} selected />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* â”€â”€ Action Buttons â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="flex items-center justify-end gap-3 mt-6 px-2">

        {isOwnProfile ? (
          <button
            onClick={() => navigate('/setup-profile')}
            className="font-mono text-[10px] px-8 py-3 border border-[var(--border-primary)] rounded-full hover:border-red-600/60 hover:text-red-400 transition-all uppercase tracking-widest cursor-pointer"
          >
            Edit Profile
          </button>
        ) : (
          <>
            {/* Connect Button */}
            {cancellingConnect ? (
              <span className="font-mono text-[10px] px-6 py-2.5 border border-red-500/50 rounded-full text-red-400 bg-red-600/15 shadow-[0_0_20px_rgba(255,45,45,0.18)] uppercase tracking-widest animate-pulse">
                âœ• Cancelled
              </span>
            ) : isConnected ? (
              <span className="font-mono text-[10px] tracking-widest uppercase text-green-400/70 border border-green-500/30 bg-green-600/10 px-4 py-2 rounded-full">
                ðŸ¤ Connected
              </span>
            ) : sendingConnect ? (
              <span className="font-mono text-[10px] tracking-widest uppercase text-green-400/80 border border-green-500/40 bg-green-600/10 px-4 py-2 rounded-full animate-pulse shadow-[0_0_16px_rgba(34,197,94,0.15)]">
                âœ“ Sending...
              </span>
            ) : isPendingSent ? (
              <button
                onClick={handleCancelConnect}
                className="font-mono text-[10px] px-6 py-2.5 border border-amber-500/40 rounded-full text-amber-400/80 hover:border-red-500/60 hover:text-red-400 hover:bg-red-600/10 hover:shadow-[0_0_16px_rgba(255,45,45,0.12)] transition-all duration-500 uppercase tracking-widest cursor-pointer group"
              >
                <span className="group-hover:hidden">âœ“ Request Sent</span>
                <span className="hidden group-hover:inline">âœ• Cancel Request</span>
              </button>
            ) : isPendingReceived ? (
              <span className="font-mono text-[10px] tracking-widest uppercase text-blue-400/70 border border-blue-500/30 bg-blue-600/10 px-4 py-2 rounded-full">
                ðŸ“¬ Wants to connect
              </span>
            ) : (
              <button
                onClick={handleConnect}
                className="font-mono text-[10px] px-6 py-2.5 border border-red-600/50 rounded-full text-red-400 hover:bg-red-600/10 hover:shadow-[0_0_20px_rgba(255,45,45,0.15)] transition-all uppercase tracking-widest cursor-pointer"
              >
                ðŸ¤ Connect
              </button>
            )}

            {/* Invite Button */}
            {myStartups.length > 0 && (
              inviteSent ? (
                <span
                  className={`font-mono text-[10px] tracking-widest uppercase px-4 py-2 rounded-full border transition-all duration-500 ${justInvited
                    ? 'text-green-400/90 border-green-500/40 bg-green-600/10 shadow-[0_0_20px_rgba(34,197,94,0.18)]'
                    : 'text-amber-400/70 border-amber-500/30 bg-amber-500/10'
                    }`}
                >
                  âœ“ Invite Sent
                </span>
              ) : (
                <button
                  onClick={() => setShowInviteModal(true)}
                  className="font-mono text-[10px] px-6 py-2.5 border border-blue-500/40 rounded-full text-blue-400/80 hover:border-blue-400 hover:text-blue-300 hover:bg-blue-600/10 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] transition-all uppercase tracking-widest cursor-pointer"
                >
                  ðŸ“© Invite to Startup
                </button>
              )
            )}
          </>
        )}
      </div>

      {/* â”€â”€ Invite Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-[var(--bg-overlay)] backdrop-blur-sm"
            onClick={() => setShowInviteModal(false)}
          />
          <div className="relative z-10 w-full max-w-md border border-[var(--border-primary)] rounded-2xl bg-[var(--bg-secondary)] p-8 space-y-6 animate-fade-in">

            <div>
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-blue-400/70 mb-1">
                Startup Invite
              </p>
              <h2 className="font-bebas text-3xl tracking-tight">
                INVITE {profile.name?.toUpperCase()}
              </h2>
            </div>

            <div className="h-px bg-[var(--bg-surface)]" />

            {/* Select Startup */}
            <div className="space-y-3">
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)]">
                Select Startup <span className="text-red-500 ml-1">*</span>
              </p>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
                {myStartups.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedStartup(s)}
                    className={`
                      w-full text-left px-4 py-3 rounded-xl border font-mono text-[11px] transition-all duration-200 cursor-pointer
                      ${selectedStartup?.id === s.id
                        ? 'border-blue-500/50 bg-blue-600/10 text-blue-300 shadow-[0_0_12px_rgba(59,130,246,0.1)]'
                        : 'border-[var(--border-primary)] bg-[var(--bg-surface)] text-[var(--text-tertiary)] hover:border-[var(--border-hover)] hover:text-[var(--text-tertiary)]'
                      }
                    `}
                  >
                    <span className="font-bebas text-base tracking-wide block leading-tight">
                      {s.name}
                    </span>
                    <span className="text-[9px] text-[var(--text-faint)] tracking-wider mt-0.5 block">
                      {s.tagline || s.stage || 'Startup'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Select Role */}
            <div className="space-y-3">
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)]">
                Select Role <span className="text-red-500 ml-1">*</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {INVITE_ROLES.map((r) => (
                  <Chip
                    key={r}
                    label={r}
                    selected={inviteRole === r && !customInviteRole}
                    onClick={() => { setInviteRole(r); setCustomInviteRole(''); }}
                  />
                ))}
                {customInviteRole && (
                  <Chip
                    label={customInviteRole}
                    selected
                    removable
                    onRemove={() => { setCustomInviteRole(''); setInviteRole(''); }}
                    onClick={() => { setCustomInviteRole(''); setInviteRole(''); }}
                  />
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customRoleInput}
                  onChange={(e) => setCustomRoleInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = customRoleInput.trim();
                      if (val) {
                        setCustomInviteRole(val);
                        setInviteRole(val);
                        setCustomRoleInput('');
                      }
                    }
                  }}
                  placeholder={customInviteRole ? 'Custom role added âœ“' : 'Or type a custom role & press Enter...'}
                  disabled={!!customInviteRole}
                  className={`flex-1 bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-blue-500/50 transition-all duration-300 ${customInviteRole ? 'opacity-40 cursor-not-allowed' : ''}`}
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setShowInviteModal(false)}
                className="font-mono text-[10px] px-5 py-2.5 border border-[var(--border-primary)] rounded-full text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:text-[var(--text-tertiary)] transition-all uppercase tracking-widest cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={!inviteRole.trim() || !selectedStartup || submittingInvite}
                onClick={handleInviteSubmit}
                className={`font-mono text-[10px] px-6 py-2.5 rounded-full uppercase tracking-widest transition-all duration-300 cursor-pointer ${inviteRole.trim() && selectedStartup && !submittingInvite
                  ? 'border border-blue-500 bg-blue-600/10 text-blue-300 hover:bg-blue-600/20 hover:shadow-[0_0_24px_rgba(59,130,246,0.15)]'
                  : 'border border-[var(--border-primary)] text-[var(--text-faint)] cursor-not-allowed'
                  }`}
              >
                {submittingInvite ? 'â³ Sending...' : 'Send Invite'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileDetails;
