import React, { useEffect, useState } from 'react';

const MyNetwork = () => {
  const [activeTab, setActiveTab] = useState('connected');
  const [sentRequests, setSentRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);

  useEffect(() => {
    try {
      setSentRequests(JSON.parse(localStorage.getItem('sentConnectionRequests') || '[]'));
      setReceivedRequests(JSON.parse(localStorage.getItem('receivedConnectionRequests') || '[]'));
    } catch {
      setSentRequests([]);
      setReceivedRequests([]);
    }
  }, []);

  const STATUS_STYLE = {
    pending: 'border-amber-500/30 text-amber-400/70 bg-amber-500/10',
    accepted: 'border-green-500/30 text-green-400/70 bg-green-500/10',
    rejected: 'border-red-500/30 text-red-400/70 bg-red-500/10',
  };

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
          { key: 'connected', label: 'Connected', icon: '🤝' },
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


      {activeTab === 'connected' && (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
          <div className="w-16 h-16 border border-white/10 rounded-2xl flex items-center justify-center mb-6">
            <span className="text-2xl opacity-30">🤝</span>
          </div>
          <p className="font-mono text-sm text-white/30 mb-2">No connections yet</p>
          <p className="font-mono text-[10px] text-white/15 max-w-xs">
            Start connecting with people in the ecosystem. Your accepted connections will appear here.
          </p>
        </div>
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
                <p className="font-mono text-[11px] text-white/20">No incoming connection requests</p>
              </div>
            ) : (
              <div className="space-y-3">
                {receivedRequests.map((req) => (
                  <div
                    key={req.id}
                    className="border border-white/10 rounded-xl bg-white/[0.02] p-5 flex items-center justify-between hover:border-white/15 transition-all"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-sm text-white/70 truncate">
                        {req.userName}
                      </p>
                      <p className="font-mono text-[10px] text-white/30 mt-1">
                        {req.userRole}
                      </p>
                    </div>
                    <span className={`shrink-0 ml-4 px-3 py-1 rounded-full border font-mono text-[9px] tracking-widest uppercase ${STATUS_STYLE[req.status] || STATUS_STYLE.pending}`}>
                      {req.status}
                    </span>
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
                <p className="font-mono text-[11px] text-white/20">No outgoing connection requests</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sentRequests.map((req) => (
                  <div
                    key={req.id}
                    className="border border-white/10 rounded-xl bg-white/[0.02] p-5 flex items-center justify-between hover:border-white/15 transition-all"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-sm text-white/70 truncate">
                        {req.userName}
                      </p>
                      <p className="font-mono text-[10px] text-white/30 mt-1">
                        {req.userRole}
                      </p>
                    </div>
                    <span className={`shrink-0 ml-4 px-3 py-1 rounded-full border font-mono text-[9px] tracking-widest uppercase ${STATUS_STYLE[req.status] || STATUS_STYLE.pending}`}>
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
