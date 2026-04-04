import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import StartupCard from '../components/StartupCard';
import { getCurrentUser, calculateStartupMatchScore } from '../utils/matchScore';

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
    contact: { email: 'hi@neuralsync.io', phone: '', instagram: '', linkedin: 'linkedin.com/company/neuralsync', facebook: '' },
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
    contact: { email: 'team@greenledger.eco', phone: '', instagram: '@greenledger', linkedin: '', facebook: '' },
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
    contact: { email: 'hello@skillforge.dev', phone: '', instagram: '', linkedin: 'linkedin.com/company/skillforge', facebook: '' },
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
    contact: { email: 'info@packpulse.co', phone: '', instagram: '', linkedin: '', facebook: '' },
    createdAt: '2026-04-01T16:45:00Z',
  },
];

const ExploreStartups = () => {
  const navigate = useNavigate();
  const currentUser = useMemo(() => getCurrentUser(), []);
  const [startups, setStartups] = useState([]);

  useEffect(() => {
    setStartups(MOCK_STARTUPS);
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-6 pt-8 pb-20 animate-fade-in">


      <div className="mb-10">
        <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-2">Discover</p>
        <h1 className="font-bebas text-5xl md:text-7xl tracking-tight leading-none">
          EXPLORE STARTUPS
        </h1>
        <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-4" />
      </div>

      {startups.length === 0 ? (

        <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
          <div className="w-16 h-16 border border-white/10 rounded-2xl flex items-center justify-center mb-6">
            <span className="text-2xl opacity-30">🚀</span>
          </div>
          <p className="font-mono text-sm text-white/30 mb-2">No startups yet. Be the first to launch 🚀</p>
          <p className="font-mono text-[10px] text-white/15 max-w-xs mb-8">
            Your next big idea could be the one everyone's been waiting for.
          </p>
          <button
            onClick={() => navigate('/dashboard/launch')}
            className="font-mono text-[10px] px-8 py-3 border border-red-600/40 rounded-full text-red-400/80 hover:border-red-500 hover:text-red-300 hover:shadow-[0_0_16px_rgba(255,45,45,0.15)] transition-all duration-300 uppercase tracking-widest cursor-pointer hover:scale-[1.03] active:scale-[0.97]"
          >
            🚀 Launch Your Startup
          </button>
        </div>
      ) : (
        <>
          <p className="font-mono text-[10px] text-white/25 mb-6 tracking-wider">
            {startups.length} startup{startups.length !== 1 ? 's' : ''} in the ecosystem
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {startups.map((startup) => {
              const matchScore = currentUser ? calculateStartupMatchScore(currentUser, startup) : 0;
              return (
                <StartupCard
                  key={startup.id}
                  startup={startup}
                  matchScore={matchScore}
                  onClick={() => navigate(`/dashboard/startup/${startup.id}`)}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default ExploreStartups;
