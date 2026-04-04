import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import MatchBadge from '../components/MatchBadge';
import RecommendedProfiles from '../components/RecommendedProfiles';
import { getCurrentUser, calculateMatchScore } from '../utils/matchScore';

const MOCK_USERS = [
  {
    id: 'user-1',
    name: 'Arjun Mehta',
    username: '@arjunm',
    role: 'Full-Stack Developer',
    skills: ['React', 'Node.js', 'TypeScript', 'AWS'],
    hashtags: ['Building Startup', 'Open Source', 'AI/ML'],
  },
  {
    id: 'user-2',
    name: 'Priya Sharma',
    username: '@priyasharma',
    role: 'Product Designer',
    skills: ['Figma', 'UI/UX', 'Design Systems', 'Prototyping'],
    hashtags: ['Design Thinking', 'Product Design', 'UX Research'],
  },
  {
    id: 'user-3',
    name: 'Rahul Verma',
    username: '@rahulv',
    role: 'Growth Marketer',
    skills: ['SEO', 'Content Strategy', 'Analytics', 'Paid Ads'],
    hashtags: ['Growth Hacking', 'SaaS', 'Marketing'],
  },
  {
    id: 'user-4',
    name: 'Sneha Patel',
    username: '@snehap',
    role: 'Backend Engineer',
    skills: ['Python', 'Django', 'PostgreSQL', 'Docker'],
    hashtags: ['Backend', 'Cloud Native', 'DevOps'],
  },
  {
    id: 'user-5',
    name: 'Karan Singh',
    username: '@karans',
    role: 'Co-Founder & CEO',
    skills: ['Strategy', 'Fundraising', 'Leadership', 'Product'],
    hashtags: ['Founder Life', 'EdTech', 'Impact'],
  },
  {
    id: 'user-6',
    name: 'Ananya Gupta',
    username: '@ananyag',
    role: 'Data Scientist',
    skills: ['ML', 'Python', 'TensorFlow', 'SQL'],
    hashtags: ['AI/ML', 'Data Science', 'NLP'],
  },
];

const ExploreNetwork = () => {
  const navigate = useNavigate();
  const currentUser = useMemo(() => getCurrentUser(), []);
  const [connectedIds, setConnectedIds] = useState(() => {
    const sent = JSON.parse(localStorage.getItem('sentConnectionRequests') || '[]');
    return new Set(sent.map((r) => r.userId));
  });
  const [sendingId, setSendingId] = useState(null);

  const handleConnect = (e, user) => {
    e.stopPropagation();
    if (connectedIds.has(user.id)) return;

    const request = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    const sent = JSON.parse(localStorage.getItem('sentConnectionRequests') || '[]');
    sent.push(request);
    localStorage.setItem('sentConnectionRequests', JSON.stringify(sent));

    setSendingId(user.id);
    setTimeout(() => {
      setConnectedIds((prev) => new Set([...prev, user.id]));
      setSendingId(null);
    }, 600);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 pt-8 pb-20 animate-fade-in">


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


      <RecommendedProfiles limit={5} compact />


      <div className="flex items-center gap-4 mt-10 mb-6">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
        <span className="font-mono text-[8px] tracking-[0.4em] uppercase text-white/15">
          All People
        </span>
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
      </div>


      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {MOCK_USERS.map((user) => {
          const alreadySent = connectedIds.has(user.id);
          const matchScore = currentUser ? calculateMatchScore(currentUser, user) : 0;

          return (
            <div
              key={user.id}
              onClick={() => navigate(`/dashboard/profile/${user.id}`)}
              className="border border-white/10 rounded-2xl bg-white/[0.02] backdrop-blur-sm p-6 hover:border-white/15 hover:bg-white/[0.03] transition-all duration-300 group cursor-pointer hover:scale-[1.01] hover:shadow-[0_8px_32px_rgba(0,0,0,0.3)]"
            >

              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-bebas text-xl tracking-wide text-white group-hover:text-red-400 transition-colors truncate">
                    {user.name}
                  </h3>
                  <p className="font-mono text-[10px] text-white/25 mt-0.5">
                    {user.username}
                  </p>
                </div>

                {sendingId === user.id ? (
                  <span className="shrink-0 ml-3 font-mono text-[9px] tracking-widest uppercase text-green-400/80 border border-green-500/40 bg-green-600/10 px-3 py-1.5 rounded-full animate-pulse shadow-[0_0_12px_rgba(34,197,94,0.15)]">
                    ✓ Sending...
                  </span>
                ) : alreadySent ? (
                  <span className="shrink-0 ml-3 font-mono text-[9px] tracking-widest uppercase text-green-400/60 border border-green-500/20 px-3 py-1.5 rounded-full">
                    ✓ Sent
                  </span>
                ) : (
                  <button
                    onClick={(e) => handleConnect(e, user)}
                    className="shrink-0 ml-3 font-mono text-[9px] px-4 py-1.5 border border-red-600/40 rounded-full text-red-400/80 hover:border-red-500 hover:text-red-300 hover:shadow-[0_0_12px_rgba(255,45,45,0.15)] transition-all duration-300 uppercase tracking-widest cursor-pointer hover:scale-[1.05] active:scale-[0.95]"
                  >
                    Connect
                  </button>
                )}
              </div>


              <p className="font-mono text-[11px] text-white/40 mb-3">
                {user.role}
              </p>


              <div className="flex flex-wrap gap-1.5 mb-3">
                {user.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-full bg-white/[0.03] border border-white/8 font-mono text-[9px] text-white/35 tracking-wider uppercase"
                  >
                    {skill}
                  </span>
                ))}
              </div>


              {matchScore > 0 && (
                <div className="pt-2 border-t border-white/5">
                  <MatchBadge score={matchScore} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ExploreNetwork;
