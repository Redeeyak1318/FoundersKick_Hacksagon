import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../backend/auth/AuthContext';
import { getMyStartups, deleteStartup, updateStartup, toggleStartupVisibility } from '../backend/services/startupService';
import { getReceivedInvites, getSentInvites, acceptInvite, rejectInvite, cancelInvite } from '../backend/services/inviteService';
import StartupCard from '../components/StartupCard';
import VisibilityToggle from '../components/VisibilityToggle';

const STATUS_STYLE = {
  PENDING: 'border-amber-500/30 text-amber-400/70 bg-amber-500/10',
  ACCEPTED: 'border-green-500/30 text-green-400/70 bg-green-500/10',
  REJECTED: 'border-red-500/30 text-red-400/70 bg-red-500/10',
};

const MyStartups = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('startups');


  const [sentRequests, setSentRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);


  const [acceptingReqId, setAcceptingReqId] = useState(null);
  const [rejectingReqId, setRejectingReqId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [editingStartup, setEditingStartup] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '', tagline: '', description: '', problem: '', stage: '',
    role: '', reason: '', market: '', solution: '',
    isPublicSolution: true,
    locationState: '', locationDistrict: '',
    contactEmail: '', contactPhone: '',
    contactInstagram: '', contactLinkedin: '', contactFacebook: '',
  });
  const [editSaving, setEditSaving] = useState(false);
  const [togglingVisibility, setTogglingVisibility] = useState(null);


  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [startupsData, received, sent] = await Promise.all([
        getMyStartups(user.id),
        getReceivedInvites(user.id),
        getSentInvites(user.id),
      ]);
      setStartups(startupsData);
      const startupIds = new Set(startupsData.map(s => s.id));
      const relevantReceived = received.filter(r => startupIds.has(r.startup_id));
      setReceivedRequests(relevantReceived);

      const relevantSent = sent.filter(s => s.type === 'join_request');
      setSentRequests(relevantSent);
    } catch (err) {
      console.error('[MyStartups] fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (startupId) => {
    if (!confirm('Are you sure you want to delete this startup? This cannot be undone.')) return;
    setDeletingId(startupId);

    const { error } = await deleteStartup(startupId);
    if (!error) {

      setStartups(prev => prev.filter(s => s.id !== startupId));
    } else {
      alert('Failed to delete startup: ' + error.message);
    }
    setDeletingId(null);
  };

  const openEditModal = (startup) => {
    setEditingStartup(startup);
    // Pre-fill ALL fields from DB data (snake_case → camelCase)
    setEditForm({
      name: startup.name || '',
      tagline: startup.tagline || '',
      description: startup.description || '',
      problem: startup.problem || '',
      stage: startup.stage || '',
      role: startup.role || '',
      reason: startup.reason || '',
      market: startup.market || '',
      solution: startup.solution || '',
      isPublicSolution: startup.is_public_solution ?? true,
      locationState: startup.location_state || '',
      locationDistrict: startup.location_district || '',
      contactEmail: startup.contact_email || '',
      contactPhone: startup.contact_phone || '',
      contactInstagram: startup.contact_instagram || '',
      contactLinkedin: startup.contact_linkedin || '',
      contactFacebook: startup.contact_facebook || '',
    });
  };

  const updateField = (field, value) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
  };

  const handleEditSave = async () => {
    if (!editingStartup || !editForm.name.trim()) return;
    setEditSaving(true);

    const { data, error } = await updateStartup(editingStartup.id, {
      name: editForm.name.trim(),
      tagline: editForm.tagline.trim(),
      description: editForm.description.trim(),
      problem: editForm.problem.trim(),
      stage: editForm.stage,
      role: editForm.role.trim(),
      reason: editForm.reason.trim(),
      market: editForm.market.trim(),
      solution: editForm.solution.trim(),
      isPublicSolution: editForm.isPublicSolution,
      locationState: editForm.locationState,
      locationDistrict: editForm.locationDistrict.trim(),
      contactEmail: editForm.contactEmail.trim(),
      contactPhone: editForm.contactPhone.trim(),
      contactInstagram: editForm.contactInstagram.trim(),
      contactLinkedin: editForm.contactLinkedin.trim(),
      contactFacebook: editForm.contactFacebook.trim(),
    });

    if (!error && data) {
      setStartups(prev => prev.map(s => s.id === data.id ? { ...s, ...data } : s));
      setEditingStartup(null);
    } else {
      alert('Failed to update: ' + (error?.message || 'Unknown error'));
    }
    setEditSaving(false);
  };

  // ── Toggle visibility (persisted to DB) ──────────────────────────
  const handleToggleVisibility = async (startup) => {
    const newValue = !startup.is_public_solution;
    setTogglingVisibility(startup.id);

    const { data, error } = await toggleStartupVisibility(startup.id, newValue);
    if (!error && data) {
      setStartups(prev => prev.map(s => s.id === data.id ? { ...s, ...data } : s));
    } else {
      alert('Failed to update visibility: ' + (error?.message || 'Unknown error'));
    }
    setTogglingVisibility(null);
  };

  const handleAccept = async (req) => {
    setAcceptingReqId(req.id);
    const { error } = await acceptInvite(req.id);
    if (!error) {
      setTimeout(() => {
        setReceivedRequests(prev => prev.filter(r => r.id !== req.id));
        setAcceptingReqId(null);
        fetchData();
      }, 600);
    } else {
      alert('Failed to accept: ' + error.message);
      setAcceptingReqId(null);
    }
  };


  const handleReject = async (req) => {
    setRejectingReqId(req.id);
    const { error } = await rejectInvite(req.id);
    if (!error) {
      setTimeout(() => {
        setReceivedRequests(prev => prev.filter(r => r.id !== req.id));
        setRejectingReqId(null);
      }, 500);
    } else {
      alert('Failed to reject: ' + error.message);
      setRejectingReqId(null);
    }
  };

  const handleCancelSentRequest = async (req) => {
    setCancellingId(req.id);
    const { error } = await cancelInvite(req.id);
    if (!error) {
      setTimeout(() => {
        setSentRequests(prev => prev.filter(r => r.id !== req.id));
        setCancellingId(null);
      }, 500);
    } else {
      alert('Failed to cancel: ' + error.message);
      setCancellingId(null);
    }
  };

  const STAGES = ['Idea', 'Validation', 'MVP', 'Early Traction', 'Growth'];

  return (
    <div className="max-w-4xl mx-auto px-6 pt-8 pb-20 animate-fade-in">


      <div className="mb-10">
        <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Your Ventures</p>
        <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
          My Startups
        </h1>
        <div className="h-px mt-4" style={{ backgroundColor: 'var(--border-primary)' }} />
      </div>


      <div className="flex items-center gap-3 mb-8">
        {[
          { key: 'startups', label: 'My Startups', icon: '📦' },
          { key: 'requests', label: 'Requests', icon: '📬' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`
              flex items-center gap-2 px-5 py-2.5 rounded-full border font-mono text-[10px] tracking-widest uppercase
              transition-all duration-300 cursor-pointer
              ${activeTab === tab.key
                ? 'border-red-600/60 bg-red-600/10 text-red-400 shadow-[0_0_20px_rgba(255,45,45,0.1)]'
                : 'border-[var(--border-primary)] text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:text-[var(--text-tertiary)]'
              }
            `}
          >
            <span className="text-sm">{tab.icon}</span>
            <span>{tab.label}</span>
            {tab.key === 'requests' && (receivedRequests.length + sentRequests.length) > 0 && (
              <span className="ml-1 w-5 h-5 rounded-full bg-red-600/20 border border-red-600/40 flex items-center justify-center text-[9px] text-red-400">
                {receivedRequests.length + sentRequests.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex items-center justify-center min-h-[30vh]">
          <div className="w-8 h-8 border border-red-600/40 flex items-center justify-center animate-pulse">
            <div className="w-4 h-4 bg-red-600/60" />
          </div>
        </div>
      )}

      {!loading && activeTab === 'startups' && (
        <>
          {startups.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
              <div className="w-16 h-16 border border-[var(--border-primary)] rounded-2xl flex items-center justify-center mb-6">
                <span className="text-2xl opacity-30">📦</span>
              </div>
              <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>No startups launched yet. Your journey starts here 🚀</p>
              <p className="text-xs mb-8 max-w-xs" style={{ color: 'var(--text-secondary)' }}>
                Start your journey by launching your first startup idea.
              </p>
              <button
                onClick={() => navigate('/dashboard/launch')}
                className="text-sm font-medium px-8 py-3 border rounded-full transition-all uppercase tracking-widest cursor-pointer"
                style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
              >
                🚀 Launch Your First Startup
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {startups.map((startup) => (
                <div
                  key={startup.id}
                  className={`transition-all duration-500 ${deletingId === startup.id ? 'opacity-30 scale-[0.98]' : ''}`}
                >
                  <StartupCard startup={startup} onClick={() => navigate(`/dashboard/startup/${startup.id}`)} />

                  <div className="flex items-center gap-3 mt-3 ml-2 flex-wrap">
                    <button
                      onClick={(e) => { e.stopPropagation(); openEditModal(startup); }}
                      className="font-mono text-[9px] px-4 py-1.5 border border-[var(--border-primary)] rounded-full text-[var(--text-muted)] hover:border-amber-500/40 hover:text-amber-400 hover:bg-amber-500/5 transition-all duration-300 uppercase tracking-widest cursor-pointer"
                    >
                      ✎ Edit
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(startup.id); }}
                      disabled={deletingId === startup.id}
                      className="font-mono text-[9px] px-4 py-1.5 border border-[var(--border-primary)] rounded-full text-[var(--text-muted)] hover:border-red-500/40 hover:text-red-400 hover:bg-red-500/5 transition-all duration-300 uppercase tracking-widest cursor-pointer disabled:opacity-30"
                    >
                      {deletingId === startup.id ? '⌛ Deleting...' : '✕ Delete'}
                    </button>

                    {/* Visibility Toggle — persisted to Supabase */}
                    <button
                      onClick={(e) => { e.stopPropagation(); handleToggleVisibility(startup); }}
                      disabled={togglingVisibility === startup.id}
                      className={`font-mono text-[9px] px-4 py-1.5 border rounded-full transition-all duration-300 uppercase tracking-widest cursor-pointer disabled:opacity-40 ${
                        startup.is_public_solution
                          ? 'border-green-500/30 text-green-400/70 hover:border-green-400/60 hover:bg-green-500/5'
                          : 'border-amber-500/30 text-amber-400/70 hover:border-amber-400/60 hover:bg-amber-500/5'
                      }`}
                    >
                      {togglingVisibility === startup.id
                        ? '⌛ Updating...'
                        : startup.is_public_solution ? '🌐 Public' : '🔒 Private'
                      }
                    </button>
                  </div>

                  {/* Team Members */}
                  {startup.startup_members && startup.startup_members.length > 0 && (
                    <div className="mt-3 ml-4 border-l-2 border-[var(--border-secondary)] pl-4 space-y-2">
                      <p className="font-mono text-[9px] tracking-[0.3em] uppercase mb-2" style={{ color: 'var(--text-secondary)' }}>
                        Team ({startup.startup_members.length})
                      </p>
                      {startup.startup_members.map((member) => (
                        <div key={member.id} className="flex items-center gap-3 py-1.5">
                          <div className="w-6 h-6 rounded-full border border-green-500/30 bg-green-500/10 flex items-center justify-center shrink-0">
                            <span className="font-mono text-[8px] text-green-400">
                              {(member.profiles?.username || member.profiles?.name || '?').charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] text-red-400/70">@{member.profiles?.username || 'unknown'}</span>
                            <span className="px-2 py-0.5 rounded-full border border-green-500/20 bg-green-500/10 font-mono text-[7px] tracking-widest uppercase text-green-400/70">{member.role}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── Requests Tab ──────────────────────────────────────────── */}
      {!loading && activeTab === 'requests' && (
        <div className="space-y-10">

          {/* ── Received Requests ──────────────────────────────────── */}
          <div>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-sm">↓</span>
              <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--text-muted)]">
                Received Requests
              </p>
            </div>

            {receivedRequests.length === 0 ? (
              <div className="border border-[var(--border-primary)] rounded-xl bg-[var(--card-bg)] p-6 text-center">
                <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>No incoming requests yet — your startups are waiting for collaborators 🌟</p>
              </div>
            ) : (
              <div className="space-y-3">
                {receivedRequests.map((req) => {
                  const isInvite = req.type === 'invite';
                  return (
                    <div
                      key={req.id}
                      className={`border rounded-xl bg-[var(--bg-surface)] p-5 transition-all duration-500 ${acceptingReqId === req.id
                          ? 'border-green-500/40 bg-green-600/[0.06] scale-[0.98]'
                          : rejectingReqId === req.id
                            ? 'border-red-500/30 bg-red-600/[0.04] opacity-60 scale-[0.98]'
                            : 'border-[var(--border-primary)] hover:border-[var(--border-hover)]'
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-mono text-sm text-[var(--text-tertiary)] truncate">
                              {req.startup?.name || 'Unknown Startup'}
                            </p>
                            <span className={`shrink-0 px-2 py-0.5 rounded-full font-mono text-[8px] tracking-widest uppercase ${isInvite
                                ? 'border border-blue-500/30 text-blue-400/70 bg-blue-500/10'
                                : 'border border-amber-500/30 text-amber-400/70 bg-amber-500/10'
                              }`}>
                              {isInvite ? 'Invite' : 'Application'}
                            </span>
                          </div>
                          <p className="font-mono text-[10px] text-[var(--text-muted)] mt-1">
                            From <span className="text-red-400/60">@{req.sender?.username || req.sender?.name || 'Unknown'}</span>
                            {' '}applying as <span className="text-blue-400/60">{req.role}</span>
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 ml-4">
                          {req.status !== 'PENDING' ? (
                            <span className={`px-3 py-1 rounded-full border font-mono text-[9px] tracking-widest uppercase ${STATUS_STYLE[req.status]}`}>
                              {req.status}
                            </span>
                          ) : acceptingReqId === req.id ? (
                            <span className="font-mono text-[9px] px-4 py-1.5 border border-green-500/50 rounded-full text-green-400 bg-green-600/15 tracking-widest uppercase animate-pulse">
                              ✓ Accepted!
                            </span>
                          ) : rejectingReqId === req.id ? (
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
                      {/* Pitch Message */}
                      {req.message && (
                        <div className="mt-3 pt-3 border-t border-[var(--border-secondary)]">
                          <p className="font-mono text-[8px] tracking-[0.25em] uppercase text-[var(--text-faint)] mb-1.5">Pitch</p>
                          <p className="font-mono text-[11px] text-[var(--text-secondary)] leading-relaxed italic">
                            "{req.message}"
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── Sent Requests ──────────────────────────────────────── */}
          <div>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-sm">↑</span>
              <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--text-muted)]">
                Sent Requests
              </p>
            </div>

            {sentRequests.length === 0 ? (
              <div className="border border-[var(--border-primary)] rounded-xl bg-[var(--card-bg)] p-6 text-center">
                <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>No outgoing requests yet — explore startups to get involved 🚀</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sentRequests.map((req) => (
                  <div
                    key={req.id}
                    className={`
                      border rounded-xl p-5 flex items-center justify-between transition-all duration-500
                      ${cancellingId === req.id
                        ? 'border-red-500/30 bg-red-600/[0.04] opacity-60 scale-[0.98]'
                        : 'border-[var(--border-primary)] bg-[var(--bg-surface)] hover:border-[var(--border-hover)]'
                      }
                    `}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-mono text-sm text-[var(--text-tertiary)] truncate">
                          {req.startup?.name || 'Unknown Startup'}
                        </p>
                        <span className="shrink-0 px-2 py-0.5 rounded-full font-mono text-[8px] tracking-widest uppercase border border-amber-500/30 text-amber-400/70 bg-amber-500/10">
                          Join Request
                        </span>
                      </div>
                      <p className="font-mono text-[10px] text-[var(--text-muted)] mt-1">
                        Applied as <span className="text-red-400/60">{req.role}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-4">
                      {cancellingId === req.id ? (
                        <span className="px-3 py-1 rounded-full border border-red-500/40 font-mono text-[9px] tracking-widest uppercase text-red-400/80 bg-red-600/10 animate-pulse">
                          Cancelling...
                        </span>
                      ) : (
                        <>
                          <span className={`px-3 py-1 rounded-full border font-mono text-[9px] tracking-widest uppercase ${STATUS_STYLE[req.status] || STATUS_STYLE.PENDING}`}>
                            {req.status}
                          </span>
                          {req.status === 'PENDING' && (
                            <button
                              onClick={() => handleCancelSentRequest(req)}
                              className="font-mono text-[9px] px-4 py-1.5 border border-[var(--border-primary)] rounded-full text-[var(--text-muted)] hover:border-red-500/50 hover:text-red-400 hover:bg-red-600/10 hover:shadow-[0_0_12px_rgba(255,45,45,0.12)] transition-all duration-300 uppercase tracking-widest cursor-pointer hover:scale-[1.03] active:scale-[0.95]"
                            >
                              Cancel
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Edit Modal (Full Form — pre-filled from DB) ────────────── */}
      {editingStartup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-[var(--bg-overlay)] backdrop-blur-sm"
            onClick={() => setEditingStartup(null)}
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[85vh] overflow-y-auto border border-[var(--border-primary)] rounded-2xl bg-[var(--bg-secondary)] p-8 space-y-6 animate-fade-in">
            <div>
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-red-500/70 mb-1">
                Edit Startup
              </p>
              <h2 className="font-bebas text-3xl tracking-tight">
                {editingStartup.name.toUpperCase()}
              </h2>
            </div>

            <div className="h-px bg-[var(--bg-surface)]" />

            {/* ── Core Info ── */}
            <div className="space-y-4">
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-secondary)]">Core Details</p>
              <div>
                <label className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] block mb-1.5">
                  Name <span className="text-red-500">*</span>
                </label>
                <input type="text" value={editForm.name} onChange={(e) => updateField('name', e.target.value)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-red-600/50 transition-all" />
              </div>
              <div>
                <label className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] block mb-1.5">Tagline</label>
                <input type="text" value={editForm.tagline} onChange={(e) => updateField('tagline', e.target.value)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-red-600/50 transition-all" />
              </div>
              <div>
                <label className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] block mb-1.5">Description</label>
                <textarea value={editForm.description} onChange={(e) => updateField('description', e.target.value)} rows={3}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-red-600/50 transition-all resize-none" />
              </div>
              <div>
                <label className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] block mb-1.5">Problem Statement</label>
                <textarea value={editForm.problem} onChange={(e) => updateField('problem', e.target.value)} rows={2}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-red-600/50 transition-all resize-none" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] block mb-1.5">Stage</label>
                  <select value={editForm.stage} onChange={(e) => updateField('stage', e.target.value)}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] focus:outline-none focus:border-red-600/50 transition-all">
                    <option value="">Select stage...</option>
                    {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] block mb-1.5">Your Role</label>
                  <input type="text" value={editForm.role} onChange={(e) => updateField('role', e.target.value)}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-red-600/50 transition-all" />
                </div>
              </div>
              <div>
                <label className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] block mb-1.5">Reason / Motivation</label>
                <textarea value={editForm.reason} onChange={(e) => updateField('reason', e.target.value)} rows={2}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-red-600/50 transition-all resize-none" />
              </div>
              <div>
                <label className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] block mb-1.5">Target Market</label>
                <input type="text" value={editForm.market} onChange={(e) => updateField('market', e.target.value)}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-red-600/50 transition-all" />
              </div>
            </div>

            <div className="h-px bg-[var(--bg-surface)]" />

            {/* ── Solution + Visibility ── */}
            <div className="space-y-4">
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-secondary)]">Solution</p>
              <div>
                <label className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] block mb-1.5">Solution</label>
                <textarea value={editForm.solution} onChange={(e) => updateField('solution', e.target.value)} rows={3}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-red-600/50 transition-all resize-none" />
              </div>
              <VisibilityToggle
                isPublic={editForm.isPublicSolution}
                onToggle={() => updateField('isPublicSolution', !editForm.isPublicSolution)}
              />
            </div>

            <div className="h-px bg-[var(--bg-surface)]" />

            {/* ── Location ── */}
            <div className="space-y-4">
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-secondary)]">Location</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] block mb-1.5">State</label>
                  <input type="text" value={editForm.locationState} onChange={(e) => updateField('locationState', e.target.value)}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-red-600/50 transition-all" />
                </div>
                <div>
                  <label className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] block mb-1.5">District</label>
                  <input type="text" value={editForm.locationDistrict} onChange={(e) => updateField('locationDistrict', e.target.value)}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-red-600/50 transition-all" />
                </div>
              </div>
            </div>

            <div className="h-px bg-[var(--bg-surface)]" />

            {/* ── Contact ── */}
            <div className="space-y-4">
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-secondary)]">Contact Details</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] block mb-1.5">Email</label>
                  <input type="email" value={editForm.contactEmail} onChange={(e) => updateField('contactEmail', e.target.value)}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-red-600/50 transition-all" />
                </div>
                <div>
                  <label className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] block mb-1.5">Phone</label>
                  <input type="tel" value={editForm.contactPhone} onChange={(e) => updateField('contactPhone', e.target.value)}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-red-600/50 transition-all" />
                </div>
                <div>
                  <label className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] block mb-1.5">Instagram</label>
                  <input type="text" value={editForm.contactInstagram} onChange={(e) => updateField('contactInstagram', e.target.value)} placeholder="@handle"
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-red-600/50 transition-all" />
                </div>
                <div>
                  <label className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] block mb-1.5">LinkedIn</label>
                  <input type="text" value={editForm.contactLinkedin} onChange={(e) => updateField('contactLinkedin', e.target.value)} placeholder="linkedin.com/in/..."
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-red-600/50 transition-all" />
                </div>
                <div className="md:col-span-2">
                  <label className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] block mb-1.5">Facebook</label>
                  <input type="text" value={editForm.contactFacebook} onChange={(e) => updateField('contactFacebook', e.target.value)} placeholder="facebook.com/..."
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-red-600/50 transition-all" />
                </div>
              </div>
            </div>

            <div className="h-px bg-[var(--bg-surface)]" />

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setEditingStartup(null)}
                className="font-mono text-[10px] px-5 py-2.5 border border-[var(--border-primary)] rounded-full text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:text-[var(--text-tertiary)] transition-all uppercase tracking-widest cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={!editForm.name.trim() || editSaving}
                onClick={handleEditSave}
                className={`font-mono text-[10px] px-6 py-2.5 rounded-full uppercase tracking-widest transition-all duration-300 cursor-pointer ${editForm.name.trim() && !editSaving
                    ? 'border border-red-600 bg-red-600/10 text-red-400 hover:bg-red-600/20 hover:shadow-[0_0_24px_rgba(255,45,45,0.15)]'
                    : 'border border-[var(--border-primary)] text-[var(--text-faint)] cursor-not-allowed'
                  }`}
              >
                {editSaving ? '⌛ Saving...' : '✓ Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyStartups;
