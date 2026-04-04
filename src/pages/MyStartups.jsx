import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StartupCard from '../components/StartupCard';

const MyStartups = () => {
  const navigate = useNavigate();
  const [startups, setStartups] = useState([]);
  const [activeTab, setActiveTab] = useState('startups');
  const [sentRequests, setSentRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('myStartups') || '[]');
      setStartups(stored);
    } catch {
      setStartups([]);
    }

    try {
      setSentRequests(JSON.parse(localStorage.getItem('sentStartupRequests') || '[]'));
      setReceivedRequests(JSON.parse(localStorage.getItem('receivedStartupRequests') || '[]'));
    } catch {
      setSentRequests([]);
      setReceivedRequests([]);
    }
  }, []);

  const [acceptingReqId, setAcceptingReqId] = useState(null);
  const [rejectingReqId, setRejectingReqId] = useState(null);

  const handleAccept = (req) => {
    setAcceptingReqId(req.id);
    setTimeout(() => {
      const updatedReceived = receivedRequests.filter((r) => r.id !== req.id);
      setReceivedRequests(updatedReceived);
      localStorage.setItem('receivedStartupRequests', JSON.stringify(updatedReceived));

      const isInvite = req.type === 'invite';

      // Add user to startup team
      const currentStartups = JSON.parse(localStorage.getItem('myStartups') || '[]');
      const updatedStartups = currentStartups.map((s) => {
        if (s.id === req.startupId) {
          const team = s.team || [];
          team.push({
            name: isInvite ? (req.invitedUserName || 'Unknown') : (req.userName || 'Unknown'),
            role: isInvite ? req.role : req.requestedRole,
            joinedAt: new Date().toISOString(),
          });
          return { ...s, team };
        }
        return s;
      });
      setStartups(updatedStartups);
      localStorage.setItem('myStartups', JSON.stringify(updatedStartups));
      setAcceptingReqId(null);
    }, 600);
  };

  const handleReject = (req) => {
    setRejectingReqId(req.id);
    setTimeout(() => {
      const updatedReceived = receivedRequests.filter((r) => r.id !== req.id);
      setReceivedRequests(updatedReceived);
      localStorage.setItem('receivedStartupRequests', JSON.stringify(updatedReceived));
      setRejectingReqId(null);
    }, 500);
  };

  const [cancellingId, setCancellingId] = useState(null);

  const handleCancelSentRequest = (req) => {
    setCancellingId(req.id);

    setTimeout(() => {

      const updatedSent = sentRequests.filter((r) => r.id !== req.id);
      setSentRequests(updatedSent);
      localStorage.setItem('sentStartupRequests', JSON.stringify(updatedSent));

      setCancellingId(null);
    }, 500);
  };

  const STATUS_STYLE = {
    pending: 'border-amber-500/30 text-amber-400/70 bg-amber-500/10',
    accepted: 'border-green-500/30 text-green-400/70 bg-green-500/10',
    rejected: 'border-red-500/30 text-red-400/70 bg-red-500/10',
  };

  return (
    <div className="max-w-4xl mx-auto px-6 pt-8 pb-20 animate-fade-in">


      <div className="mb-10">
        <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-2">Your Ventures</p>
        <h1 className="font-bebas text-5xl md:text-7xl tracking-tight leading-none">
          MY STARTUPS
        </h1>
        <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-4" />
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
                : 'border-white/10 text-white/30 hover:border-white/20 hover:text-white/50'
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


      {activeTab === 'startups' && (
        <>
          {startups.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
              <div className="w-16 h-16 border border-white/10 rounded-2xl flex items-center justify-center mb-6">
                <span className="text-2xl opacity-30">📦</span>
              </div>
              <p className="font-mono text-sm text-white/30 mb-2">No startups launched yet. Your journey starts here 🚀</p>
              <p className="font-mono text-[10px] text-white/15 mb-8 max-w-xs">
                Start your journey by launching your first startup idea.
              </p>
              <button
                onClick={() => navigate('/dashboard/launch')}
                className="font-mono text-[10px] px-8 py-3 border border-red-600/40 rounded-full text-red-400/80 hover:border-red-500 hover:text-red-300 hover:shadow-[0_0_16px_rgba(255,45,45,0.15)] transition-all uppercase tracking-widest cursor-pointer"
              >
                🚀 Launch Your First Startup
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {startups.map((startup) => (
                <div key={startup.id}>
                  <StartupCard startup={startup} onClick={() => navigate(`/dashboard/startup/${startup.id}`)} />


                  {startup.team && startup.team.length > 0 && (
                    <div className="mt-3 ml-4 border-l-2 border-white/5 pl-4 space-y-2">
                      <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/25 mb-2">
                        Team ({startup.team.length})
                      </p>
                      {startup.team.map((member, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-3 py-1.5"
                        >
                          <div className="w-6 h-6 rounded-full border border-green-500/30 bg-green-500/10 flex items-center justify-center shrink-0">
                            <span className="font-mono text-[8px] text-green-400">
                              {member.name ? member.name.charAt(0).toUpperCase() : '?'}
                            </span>
                          </div>
                          <div>
                            <span className="font-mono text-[11px] text-white/50">{member.name}</span>
                            <span className="font-mono text-[9px] text-white/20 ml-2">• {member.role}</span>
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


      {activeTab === 'requests' && (
        <div className="space-y-10">


          <div>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-sm">↓</span>
              <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/40">
                Received Requests
              </p>
            </div>

            {receivedRequests.length === 0 ? (
              <div className="border border-white/5 rounded-xl bg-white/[0.01] p-6 text-center">
                <p className="font-mono text-[11px] text-white/20">No incoming requests yet — your startups are waiting for collaborators 🌟</p>
              </div>
            ) : (
              <div className="space-y-3">
                {receivedRequests.map((req) => {
                  const isInvite = req.type === 'invite';
                  return (
                    <div
                      key={req.id}
                      className={`border rounded-xl bg-white/[0.02] p-5 flex items-center justify-between transition-all duration-500 ${
                        acceptingReqId === req.id
                          ? 'border-green-500/40 bg-green-600/[0.06] scale-[0.98]'
                          : rejectingReqId === req.id
                          ? 'border-red-500/30 bg-red-600/[0.04] opacity-60 scale-[0.98]'
                          : 'border-white/10 hover:border-white/15'
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-mono text-sm text-white/70 truncate">
                            {req.startupName}
                          </p>
                          <span className={`shrink-0 px-2 py-0.5 rounded-full font-mono text-[8px] tracking-widest uppercase ${
                            isInvite
                              ? 'border border-blue-500/30 text-blue-400/70 bg-blue-500/10'
                              : 'border border-amber-500/30 text-amber-400/70 bg-amber-500/10'
                          }`}>
                            {isInvite ? 'Invite Received' : 'Join Request'}
                          </span>
                        </div>
                        <p className="font-mono text-[10px] text-white/30 mt-1">
                          {isInvite
                            ? <>Invited as <span className="text-blue-400/60">{req.role}</span></>
                            : <>Wants to join as <span className="text-red-400/60">{req.requestedRole}</span></>
                          }
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-4">
                        {acceptingReqId === req.id ? (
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
                  );
                })}
              </div>
            )}
          </div>


          <div>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-sm">↑</span>
              <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-white/40">
                Sent Requests
              </p>
            </div>

            {sentRequests.length === 0 ? (
              <div className="border border-white/5 rounded-xl bg-white/[0.01] p-6 text-center">
                <p className="font-mono text-[11px] text-white/20">No outgoing requests yet — explore startups to get involved 🚀</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sentRequests.map((req) => {
                  const isInvite = req.type === 'invite';
                  return (
                    <div
                      key={req.id}
                      className={`
                        border rounded-xl p-5 flex items-center justify-between transition-all duration-500
                        ${cancellingId === req.id
                          ? 'border-red-500/30 bg-red-600/[0.04] opacity-60 scale-[0.98]'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/15'
                        }
                      `}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-mono text-sm text-white/70 truncate">
                            {req.startupName}
                          </p>
                          <span className={`shrink-0 px-2 py-0.5 rounded-full font-mono text-[8px] tracking-widest uppercase ${
                            isInvite
                              ? 'border border-blue-500/30 text-blue-400/70 bg-blue-500/10'
                              : 'border border-amber-500/30 text-amber-400/70 bg-amber-500/10'
                          }`}>
                            {isInvite ? 'Invite Sent' : 'Join Request'}
                          </span>
                        </div>
                        <p className="font-mono text-[10px] text-white/30 mt-1">
                          {isInvite
                            ? <>Invited <span className="text-blue-400/60">{req.invitedUserName}</span> as <span className="text-blue-400/60">{req.role}</span></>
                            : <>Applied as <span className="text-red-400/60">{req.requestedRole}</span></>
                          }
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-4">
                        {cancellingId === req.id ? (
                          <span className="px-3 py-1 rounded-full border border-red-500/40 font-mono text-[9px] tracking-widest uppercase text-red-400/80 bg-red-600/10 animate-pulse">
                            Cancelling...
                          </span>
                        ) : (
                          <>
                            <span className={`px-3 py-1 rounded-full border font-mono text-[9px] tracking-widest uppercase ${STATUS_STYLE[req.status] || STATUS_STYLE.pending}`}>
                              {req.status}
                            </span>
                            {req.status === 'pending' && (
                              <button
                                onClick={() => handleCancelSentRequest(req)}
                                className="font-mono text-[9px] px-4 py-1.5 border border-white/10 rounded-full text-white/40 hover:border-red-500/50 hover:text-red-400 hover:bg-red-600/10 hover:shadow-[0_0_12px_rgba(255,45,45,0.12)] transition-all duration-300 uppercase tracking-widest cursor-pointer hover:scale-[1.03] active:scale-[0.95]"
                              >
                                Cancel
                              </button>
                            )}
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

export default MyStartups;
