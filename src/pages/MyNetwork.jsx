import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import MatchBadge from '../components/MatchBadge';
import { getCurrentUser, calculateMatchScore } from '../utils/matchScore';

const MyNetwork = () => {
  const navigate = useNavigate();
  const currentUser = useMemo(() => getCurrentUser(), []);
  const [activeTab, setActiveTab] = useState('connected');
  const [sentRequests, setSentRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [connections, setConnections] = useState([]);

  useEffect(() => {
    try {
      setSentRequests(JSON.parse(localStorage.getItem('sentConnectionRequests') || '[]'));
      setReceivedRequests(JSON.parse(localStorage.getItem('receivedConnectionRequests') || '[]'));
      setConnections(JSON.parse(localStorage.getItem('connections') || '[]'));
    } catch {
      setSentRequests([]);
      setReceivedRequests([]);
      setConnections([]);
    }
  }, []);

  const [acceptingId, setAcceptingId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);

  const handleAccept = useCallback((req) => {
    setAcceptingId(req.id);
    setTimeout(() => {
      // Remove from received
      const updated = receivedRequests.filter((r) => r.id !== req.id);
      setReceivedRequests(updated);
      localStorage.setItem('receivedConnectionRequests', JSON.stringify(updated));

      // Add to connections
      const newConnection = {
        id: req.userId,
        name: req.userName,
        role: req.userRole,
        connectedAt: new Date().toISOString(),
      };
      const updatedConnections = [...connections, newConnection];
      setConnections(updatedConnections);
      localStorage.setItem('connections', JSON.stringify(updatedConnections));
      setAcceptingId(null);
    }, 600);
  }, [receivedRequests, connections]);

  const handleReject = useCallback((req) => {
    setRejectingId(req.id);
    setTimeout(() => {
      const updated = receivedRequests.filter((r) => r.id !== req.id);
      setReceivedRequests(updated);
      localStorage.setItem('receivedConnectionRequests', JSON.stringify(updated));
      setRejectingId(null);
    }, 500);
  }, [receivedRequests]);

  return (
    <div className="max-w-4xl mx-auto px-6 pt-8 pb-20 animate-fade-in">


      <div className="mb-10">
        <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-2">
          Your Circle
        </p>
        <h1 className="font-bebas text-5xl md:text-7xl tracking-tight leading-none">
          MY NETWORK
        </h1>
        <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-4" />
      </div>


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
                : 'border-white/10 text-white/30 hover:border-white/20 hover:text-white/50'
              }
            `}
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


      {activeTab === 'connected' && (
        connections.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
            <div className="w-16 h-16 border border-white/10 rounded-2xl flex items-center justify-center mb-6">
              <span className="text-2xl opacity-30">🤝</span>
            </div>
            <p className="font-mono text-sm text-white/30 mb-2">Start building your network 🤝</p>
            <p className="font-mono text-[10px] text-white/15 max-w-xs mb-8">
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
            {connections.map((conn) => (
              <div
                key={conn.id}
                onClick={() => navigate(`/dashboard/profile/${conn.id}`)}
                className="border border-white/10 rounded-xl bg-white/[0.02] p-5 flex items-center justify-between hover:border-white/15 hover:bg-white/[0.03] transition-all duration-300 cursor-pointer group hover:scale-[1.01]"
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-full border border-red-600/30 bg-red-600/10 flex items-center justify-center shrink-0">
                    <span className="font-bebas text-sm text-red-400">
                      {conn.name ? conn.name.charAt(0).toUpperCase() : '?'}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-sm text-white/70 truncate group-hover:text-red-400 transition-colors">
                      {conn.name}
                    </p>
                    <p className="font-mono text-[10px] text-white/30 mt-0.5">
                      {conn.role}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-4">
                  {(() => {
                    const score = currentUser ? calculateMatchScore(currentUser, conn) : 0;
                    return score > 0 ? <MatchBadge score={score} /> : null;
                  })()}
                  <span className="px-3 py-1 rounded-full border border-green-500/20 font-mono text-[9px] tracking-widest uppercase text-green-400/60 bg-green-500/10">
                    Connected
                  </span>
                </div>
              </div>
            ))}
          </div>
        )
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
                <p className="font-mono text-[11px] text-white/20">No incoming requests yet — your network is growing 🌱</p>
              </div>
            ) : (
              <div className="space-y-3">
                {receivedRequests.map((req) => (
                  <div
                    key={req.id}
                    className={`border rounded-xl bg-white/[0.02] p-5 flex items-center justify-between transition-all duration-500 ${
                      acceptingId === req.id
                        ? 'border-green-500/40 bg-green-600/[0.06] scale-[0.98]'
                        : rejectingId === req.id
                        ? 'border-red-500/30 bg-red-600/[0.04] opacity-60 scale-[0.98]'
                        : 'border-white/10 hover:border-white/15'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-sm text-white/70 truncate">
                        {req.userName}
                      </p>
                      <p className="font-mono text-[10px] text-white/30 mt-1">
                        {req.userRole}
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
                ))}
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
                <p className="font-mono text-[11px] text-white/20">No outgoing requests yet — explore the network to connect 🌐</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sentRequests.map((req) => (
                  <div
                    key={req.id}
                    className="border border-white/10 rounded-xl bg-white/[0.02] p-5 flex items-center justify-between hover:border-white/15 hover:bg-white/[0.03] transition-all duration-300"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-sm text-white/70 truncate">
                        {req.userName}
                      </p>
                      <p className="font-mono text-[10px] text-white/30 mt-1">
                        {req.userRole}
                      </p>
                    </div>
                    <span className="shrink-0 ml-4 px-3 py-1 rounded-full border border-amber-500/30 text-amber-400/70 bg-amber-500/10 font-mono text-[9px] tracking-widest uppercase">
                      {req.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyNetwork;
