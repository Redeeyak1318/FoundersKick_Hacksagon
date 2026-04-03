import React, { useState } from 'react';

const MOCK_USERS = [
  {
    id: 'user-1',
    name: 'Arjun Mehta',
    username: '@arjunm',
    role: 'Full-Stack Developer',
    skills: ['React', 'Node.js', 'TypeScript', 'AWS'],
  },
  {
    id: 'user-2',
    name: 'Priya Sharma',
    username: '@priyasharma',
    role: 'Product Designer',
    skills: ['Figma', 'UI/UX', 'Design Systems', 'Prototyping'],
  },
  {
    id: 'user-3',
    name: 'Rahul Verma',
    username: '@rahulv',
    role: 'Growth Marketer',
    skills: ['SEO', 'Content Strategy', 'Analytics', 'Paid Ads'],
  },
  {
    id: 'user-4',
    name: 'Sneha Patel',
    username: '@snehap',
    role: 'Backend Engineer',
    skills: ['Python', 'Django', 'PostgreSQL', 'Docker'],
  },
  {
    id: 'user-5',
    name: 'Karan Singh',
    username: '@karans',
    role: 'Co-Founder & CEO',
    skills: ['Strategy', 'Fundraising', 'Leadership', 'Product'],
  },
  {
    id: 'user-6',
    name: 'Ananya Gupta',
    username: '@ananyag',
    role: 'Data Scientist',
    skills: ['ML', 'Python', 'TensorFlow', 'SQL'],
  },
];

const ExploreNetwork = () => {
  const [connectedIds, setConnectedIds] = useState(() => {
    const sent = JSON.parse(localStorage.getItem('sentConnectionRequests') || '[]');
    return new Set(sent.map((r) => r.userId));
  });

  const handleConnect = (user) => {
    if (connectedIds.has(user.id)) return;

    const request = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    // Save to sent
    const sent = JSON.parse(localStorage.getItem('sentConnectionRequests') || '[]');
    sent.push(request);
    localStorage.setItem('sentConnectionRequests', JSON.stringify(sent));

    // Simulate received
    const received = JSON.parse(localStorage.getItem('receivedConnectionRequests') || '[]');
    received.push(request);
    localStorage.setItem('receivedConnectionRequests', JSON.stringify(received));

    setConnectedIds((prev) => new Set([...prev, user.id]));
  };

  return (
    <div className="max-w-4xl mx-auto px-6 pt-8 pb-20 animate-fade-in">

      {/* Header */}
      <div className="mb-10">
        <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-2">
          Discover People
        </p>
        <h1 className="font-bebas text-5xl md:text-7xl tracking-tight leading-none">
          EXPLORE NETWORK
        </h1>
        <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-4" />
      </div>

      <p className="font-mono text-[10px] text-white/25 mb-6 tracking-wider">
        {MOCK_USERS.length} people in the ecosystem
      </p>

      {/* User grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {MOCK_USERS.map((user) => {
          const alreadySent = connectedIds.has(user.id);

          return (
            <div
              key={user.id}
              className="border border-white/10 rounded-2xl bg-white/[0.02] backdrop-blur-sm p-6 hover:border-white/15 hover:bg-white/[0.03] transition-all duration-300 group"
            >
              {/* Top row */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-bebas text-xl tracking-wide text-white group-hover:text-red-400 transition-colors truncate">
                    {user.name}
                  </h3>
                  <p className="font-mono text-[10px] text-white/25 mt-0.5">
                    {user.username}
                  </p>
                </div>
                {/* Connect button */}
                {alreadySent ? (
                  <span className="shrink-0 ml-3 font-mono text-[9px] tracking-widest uppercase text-green-400/60 border border-green-500/20 px-3 py-1.5 rounded-full">
                    ✓ Sent
                  </span>
                ) : (
                  <button
                    onClick={() => handleConnect(user)}
                    className="shrink-0 ml-3 font-mono text-[9px] px-4 py-1.5 border border-red-600/40 rounded-full text-red-400/80 hover:border-red-500 hover:text-red-300 hover:shadow-[0_0_12px_rgba(255,45,45,0.15)] transition-all uppercase tracking-widest cursor-pointer"
                  >
                    Connect
                  </button>
                )}
              </div>

              {/* Role */}
              <p className="font-mono text-[11px] text-white/40 mb-3">
                {user.role}
              </p>

              {/* Skills */}
              <div className="flex flex-wrap gap-1.5">
                {user.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-full bg-white/[0.03] border border-white/8 font-mono text-[9px] text-white/35 tracking-wider uppercase"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ExploreNetwork;
