import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Chip from '../components/Chip';
import MatchBadge from '../components/MatchBadge';
import { getCurrentUser, calculateStartupMatchScore } from '../utils/matchScore';

const JOIN_ROLES = ['Co-Founder', 'Developer', 'Designer', 'Marketing', 'Sales'];

const MOCK_STARTUPS = [
  {
    id: 'mock-1',
    name: 'NeuralSync',
    tagline: 'AI-powered team collaboration for remote startups',
    description: 'NeuralSync uses machine learning to optimize asynchronous communication, auto-prioritize tasks, and predict project bottlenecks before they happen.',
    problem: 'Remote teams waste 30% of their time on communication overhead and context switching.',
    stage: 'MVP',
    role: 'Founder',
    reason: 'Having worked in 3 remote-first startups, I experienced the pain of async coordination firsthand.',
    market: 'Remote-first startups, distributed engineering teams',
    solution: 'An AI layer that sits on top of existing tools (Slack, Linear, GitHub) and surfaces the right context at the right time, reducing meetings by 60%.',
    isPublicSolution: true,
    skills: ['React', 'Node.js', 'ML', 'AI/ML'],
    hashtags: ['Building Startup', 'AI/ML', 'SaaS'],
    contact: { email: 'hi@neuralsync.io' },
    createdAt: '2026-03-28T10:00:00Z',
  },
  {
    id: 'mock-2',
    name: 'GreenLedger',
    tagline: 'Carbon tracking for small businesses',
    description: 'Automated carbon footprint tracking integrated directly with accounting platforms.',
    problem: 'Small businesses want to track their environmental impact but lack the tools and expertise.',
    stage: 'Validation',
    role: 'Co-Founder',
    reason: 'Climate action should not be exclusive to large enterprises with ESG budgets.',
    market: 'SMBs, freelancers, D2C brands',
    solution: '',
    isPublicSolution: false,
    skills: ['Python', 'Django', 'Analytics'],
    hashtags: ['Impact', 'Cloud Native', 'Open Source'],
    contact: { email: 'team@greenledger.eco' },
    createdAt: '2026-03-25T14:30:00Z',
  },
  {
    id: 'mock-3',
    name: 'SkillForge',
    tagline: 'Peer-to-peer micro-mentoring marketplace',
    description: 'Connect with domain experts for 15-minute focused mentoring sessions on specific skill gaps.',
    problem: 'Traditional mentoring is unstructured and hard to access for early-career professionals.',
    stage: 'Early Traction',
    role: 'Owner',
    reason: 'A single 15-minute conversation with the right person changed my career trajectory.',
    market: 'Gen-Z professionals, bootcamp graduates, career switchers',
    solution: 'A matching algorithm that pairs mentors and mentees based on specific micro-skills, availability windows, and learning styles.',
    isPublicSolution: true,
    skills: ['UI/UX', 'React', 'Node.js', 'Product'],
    hashtags: ['EdTech', 'Design Thinking', 'Product Design'],
    contact: { email: 'hello@skillforge.dev' },
    createdAt: '2026-03-20T09:15:00Z',
  },
  {
    id: 'mock-4',
    name: 'PackPulse',
    tagline: 'Smart packaging analytics for e-commerce',
    description: 'Reduce packaging waste and shipping costs with AI-optimized box sizing and material recommendations.',
    problem: 'E-commerce companies overspend on packaging by 20-35% due to suboptimal sizing.',
    stage: 'Idea',
    role: 'Founder',
    reason: 'Working in logistics, I saw thousands of oversized boxes shipped daily.',
    market: 'D2C e-commerce brands, fulfillment centers',
    solution: '',
    isPublicSolution: false,
    skills: ['Python', 'TensorFlow', 'SQL'],
    hashtags: ['Data Science', 'AI/ML', 'Growth Hacking'],
    contact: { email: 'info@packpulse.co' },
    createdAt: '2026-04-01T16:45:00Z',
  },
];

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
      <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/30">
        {label}
      </p>
      {children || (
        <p className="font-mono text-sm text-white/70 leading-relaxed">
          {value}
        </p>
      )}
    </div>
  );
};

const StartupDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [startup, setStartup] = useState(null);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinRole, setJoinRole] = useState('');
  const [customJoinRole, setCustomJoinRole] = useState('');
  const [joinSent, setJoinSent] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [justJoined, setJustJoined] = useState(false);
  const currentUser = useMemo(() => getCurrentUser(), []);

  useEffect(() => {
    const myStartups = JSON.parse(localStorage.getItem('myStartups') || '[]');
    const all = [...myStartups, ...MOCK_STARTUPS];
    const found = all.find((s) => s.id === id);
    setStartup(found || null);


    const sent = JSON.parse(localStorage.getItem('sentStartupRequests') || '[]');
    if (sent.some((r) => r.startupId === id)) {
      setJoinSent(true);
    }
  }, [id]);

  const handleJoinSubmit = () => {
    const role = joinRole.trim();
    if (!role) return;


    const existingSent = JSON.parse(localStorage.getItem('sentStartupRequests') || '[]');
    if (existingSent.some((r) => r.startupId === startup.id && r.status === 'pending')) {
      setJoinSent(true);
      setShowJoinModal(false);
      return;
    }

    const request = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      startupId: startup.id,
      startupName: startup.name,
      requestedRole: role,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };


    existingSent.push(request);
    localStorage.setItem('sentStartupRequests', JSON.stringify(existingSent));


    const received = JSON.parse(localStorage.getItem('receivedStartupRequests') || '[]');
    received.push(request);
    localStorage.setItem('receivedStartupRequests', JSON.stringify(received));

    setJoinSent(true);
    setJustJoined(true);
    setShowJoinModal(false);
    setJoinRole('');
    setCustomJoinRole('');
    setTimeout(() => setJustJoined(false), 1200);
  };

  const handleCancelRequest = () => {
    setCancelling(true);

    setTimeout(() => {
      const sent = JSON.parse(localStorage.getItem('sentStartupRequests') || '[]');
      const updatedSent = sent.filter((r) => r.startupId !== id);
      localStorage.setItem('sentStartupRequests', JSON.stringify(updatedSent));


      const received = JSON.parse(localStorage.getItem('receivedStartupRequests') || '[]');
      const updatedReceived = received.filter((r) => r.startupId !== id);
      localStorage.setItem('receivedStartupRequests', JSON.stringify(updatedReceived));

      setJoinSent(false);
      setCancelling(false);
    }, 600);
  };

  if (!startup) {
    return (
      <div className="max-w-3xl mx-auto px-6 pt-12 pb-20 animate-fade-in">
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
          <p className="font-mono text-sm text-white/30 mb-4">Startup not found</p>
          <button
            onClick={() => navigate('/dashboard/explore')}
            className="font-mono text-[10px] px-6 py-2.5 border border-white/10 rounded-full text-white/40 hover:border-white/20 hover:text-white/60 transition-all uppercase tracking-widest cursor-pointer"
          >
            ← Back to Explore
          </button>
        </div>
      </div>
    );
  }

  const stageStyle = STAGE_COLORS[startup.stage] || 'border-white/20 text-white/50 bg-white/5';
  const isOwner = JSON.parse(localStorage.getItem('myStartups') || '[]').some((s) => s.id === id);
  const matchScore = (!isOwner && currentUser) ? calculateStartupMatchScore(currentUser, startup) : 0;

  return (
    <div className="max-w-3xl mx-auto px-6 pt-8 pb-20 animate-fade-in">


      <button
        onClick={() => navigate(-1)}
        className="font-mono text-[10px] text-white/30 hover:text-white/60 transition-colors uppercase tracking-widest mb-8 cursor-pointer"
      >
        ← Back
      </button>


      <div className="mb-10">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-2">
              Startup Profile
            </p>
            <h1 className="font-bebas text-5xl md:text-7xl tracking-tight leading-none">
              {startup.name.toUpperCase()}
            </h1>
            <p className="font-mono text-sm text-white/40 mt-2">
              {startup.tagline}
            </p>
          </div>
          <span className={`shrink-0 px-4 py-1.5 rounded-full border font-mono text-[9px] tracking-widest uppercase ${stageStyle}`}>
            {startup.stage}
          </span>
        </div>
        <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-6" />
      </div>


      {matchScore > 0 && (
        <div className="mb-8">
          <MatchBadge score={matchScore} variant="banner" />
        </div>
      )}


      <div className="border border-white/10 rounded-2xl bg-white/[0.02] backdrop-blur-sm p-8 md:p-10 space-y-8">

        <DetailRow label="Description" value={startup.description} />
        <DetailRow label="Problem Statement" value={startup.problem} />
        <DetailRow label="Creator Role" value={startup.role} />
        <DetailRow label="Target Market" value={startup.market} />
        <DetailRow label="Reason" value={startup.reason} />


        <div className="space-y-1.5">
          <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/30">
            Solution
          </p>
          {startup.isPublicSolution && startup.solution ? (
            <div className="bg-white/[0.02] border border-white/5 rounded-xl px-5 py-4">
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-green-500/60 mb-2">
                🌐 Public
              </p>
              <p className="font-mono text-sm text-white/60 leading-relaxed">
                {startup.solution}
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-5 py-4 bg-white/[0.02] border border-white/5 rounded-xl">
              <span className="text-amber-400/60 text-sm">🔒</span>
              <span className="font-mono text-[10px] text-amber-400/50 tracking-wider uppercase">
                Hidden by founder
              </span>
            </div>
          )}
        </div>
      </div>


      <div className="flex items-center justify-between mt-6 px-2">
        <div className="flex items-center gap-4">
          {startup.createdAt && (
            <p className="font-mono text-[9px] text-white/15 tracking-wider">
              Launched {new Date(startup.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          )}
          {isOwner && (
            <span className="font-mono text-[9px] tracking-widest uppercase text-red-500/50 border border-red-500/20 px-3 py-1 rounded-full">
              Your Startup
            </span>
          )}
        </div>

        {!isOwner && (
          cancelling ? (
            <span className="font-mono text-[10px] px-6 py-2.5 border border-red-500/50 rounded-full text-red-400 bg-red-600/15 shadow-[0_0_20px_rgba(255,45,45,0.18)] uppercase tracking-widest animate-pulse">
              ✕ Cancelled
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
              <span className="group-hover:hidden">✓ Request Sent</span>
              <span className="hidden group-hover:inline">✕ Cancel Request</span>
            </button>
          ) : (
            <button
              onClick={() => setShowJoinModal(true)}
              className="font-mono text-[10px] px-6 py-2.5 border border-red-600/50 rounded-full text-red-400 hover:bg-red-600/10 hover:shadow-[0_0_20px_rgba(255,45,45,0.15)] transition-all duration-300 uppercase tracking-widest cursor-pointer hover:scale-[1.03] active:scale-[0.97]"
            >
              🤝 Join Startup
            </button>
          )
        )}
      </div>


      {showJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowJoinModal(false)}
          />
          <div className="relative z-10 w-full max-w-md border border-white/10 rounded-2xl bg-[#0a0a0a] p-8 space-y-6 animate-fade-in">

            <div>
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-red-500/70 mb-1">
                Join Request
              </p>
              <h2 className="font-bebas text-3xl tracking-tight">
                JOIN {startup.name.toUpperCase()}
              </h2>
            </div>

            <div className="h-px bg-white/5" />

            <div className="space-y-3">
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/40">
                Select Role <span className="text-red-500 ml-1">*</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {JOIN_ROLES.map((r) => (
                  <Chip
                    key={r}
                    label={r}
                    selected={joinRole === r}
                    onClick={() => { setJoinRole(r); setCustomJoinRole(''); }}
                  />
                ))}
              </div>
              <input
                type="text"
                value={customJoinRole}
                onChange={(e) => { setCustomJoinRole(e.target.value); setJoinRole(e.target.value); }}
                placeholder="Or type a custom role..."
                className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2.5 font-mono text-[11px] text-white/90 placeholder:text-white/20 focus:outline-none focus:border-red-600/50 transition-all duration-300"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setShowJoinModal(false)}
                className="font-mono text-[10px] px-5 py-2.5 border border-white/10 rounded-full text-white/40 hover:border-white/20 hover:text-white/60 transition-all uppercase tracking-widest cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={!joinRole.trim()}
                onClick={handleJoinSubmit}
                className={`font-mono text-[10px] px-6 py-2.5 rounded-full uppercase tracking-widest transition-all duration-300 cursor-pointer ${joinRole.trim()
                  ? 'border border-red-600 bg-red-600/10 text-red-400 hover:bg-red-600/20 hover:shadow-[0_0_24px_rgba(255,45,45,0.15)]'
                  : 'border border-white/10 text-white/20 cursor-not-allowed'
                  }`}
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StartupDetails;
