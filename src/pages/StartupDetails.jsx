import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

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

  useEffect(() => {
    const myStartups = JSON.parse(localStorage.getItem('myStartups') || '[]');
    const all = [...myStartups, ...MOCK_STARTUPS];
    const found = all.find((s) => s.id === id);
    setStartup(found || null);
  }, [id]);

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
    </div>
  );
};

export default StartupDetails;
