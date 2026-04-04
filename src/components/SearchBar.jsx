import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchFilters from './SearchFilters';
import MatchBadge from './MatchBadge';
import { getCurrentUser, calculateMatchScore, calculateStartupMatchScore } from '../utils/matchScore';

const MOCK_USERS = [
  { id: 'user-1', name: 'Arjun Mehta', role: 'Full-Stack Developer', state: 'Maharashtra', district: 'Mumbai', skills: ['React', 'Node.js', 'TypeScript', 'AWS'], hashtags: ['Building Startup', 'Open Source', 'AI/ML'] },
  { id: 'user-2', name: 'Priya Sharma', role: 'Product Designer', state: 'Karnataka', district: 'Bangalore', skills: ['Figma', 'UI/UX', 'Design Systems', 'Prototyping'], hashtags: ['Design Thinking', 'Product Design', 'UX Research'] },
  { id: 'user-3', name: 'Rahul Verma', role: 'Growth Marketer', state: 'Delhi', district: 'New Delhi', skills: ['SEO', 'Content Strategy', 'Analytics', 'Paid Ads'], hashtags: ['Growth Hacking', 'SaaS', 'Marketing'] },
  { id: 'user-4', name: 'Sneha Patel', role: 'Backend Engineer', state: 'Gujarat', district: 'Ahmedabad', skills: ['Python', 'Django', 'PostgreSQL', 'Docker'], hashtags: ['Backend', 'Cloud Native', 'DevOps'] },
  { id: 'user-5', name: 'Karan Singh', role: 'Co-Founder & CEO', state: 'Haryana', district: 'Gurugram', skills: ['Strategy', 'Fundraising', 'Leadership', 'Product'], hashtags: ['Founder Life', 'EdTech', 'Impact'] },
  { id: 'user-6', name: 'Ananya Gupta', role: 'Data Scientist', state: 'Telangana', district: 'Hyderabad', skills: ['ML', 'Python', 'TensorFlow', 'SQL'], hashtags: ['AI/ML', 'Data Science', 'NLP'] },
];

const MOCK_STARTUPS = [
  { id: 'mock-1', name: 'NeuralSync', tagline: 'AI-powered team collaboration for remote startups', stage: 'MVP', state: 'Karnataka', description: 'AI-powered collaboration', market: 'Remote-first startups', skills: ['React', 'Node.js', 'ML', 'AI/ML'], hashtags: ['Building Startup', 'AI/ML', 'SaaS'] },
  { id: 'mock-2', name: 'GreenLedger', tagline: 'Carbon tracking for small businesses', stage: 'Validation', state: 'Maharashtra', description: 'Carbon footprint tracking', market: 'SMBs, freelancers', skills: ['Python', 'Django', 'Analytics'], hashtags: ['Impact', 'Cloud Native', 'Open Source'] },
  { id: 'mock-3', name: 'SkillForge', tagline: 'Peer-to-peer micro-mentoring marketplace', stage: 'Early Traction', state: 'Delhi', description: 'Micro-mentoring sessions', market: 'Gen-Z professionals', skills: ['UI/UX', 'React', 'Node.js', 'Product'], hashtags: ['EdTech', 'Design Thinking', 'Product Design'] },
  { id: 'mock-4', name: 'PackPulse', tagline: 'Smart packaging analytics for e-commerce', stage: 'Idea', state: 'Gujarat', description: 'AI-optimized packaging', market: 'D2C e-commerce', skills: ['Python', 'TensorFlow', 'SQL'], hashtags: ['Data Science', 'AI/ML', 'Growth Hacking'] },
];

const STAGES = ['Idea', 'Validation', 'MVP', 'Early Traction', 'Growth'];
const STATES = ['Delhi', 'Gujarat', 'Haryana', 'Karnataka', 'Maharashtra', 'Telangana', 'Tamil Nadu', 'Uttar Pradesh', 'West Bengal', 'Rajasthan'];
const DISTRICTS = ['Ahmedabad', 'Bangalore', 'Chennai', 'Gurugram', 'Hyderabad', 'Jaipur', 'Kolkata', 'Mumbai', 'New Delhi', 'Pune'];

const STAGE_COLORS = {
  'Idea': 'text-purple-400 border-purple-500/30 bg-purple-500/5',
  'Validation': 'text-amber-400 border-amber-500/30 bg-amber-500/5',
  'MVP': 'text-blue-400 border-blue-500/30 bg-blue-500/5',
  'Early Traction': 'text-emerald-400 border-emerald-500/30 bg-emerald-500/5',
  'Growth': 'text-red-400 border-red-500/30 bg-red-500/5',
};

const HighlightText = ({ text, query }) => {
  if (!query || !text) return <>{text}</>;
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <span className="text-red-400 font-bold">{text.slice(idx, idx + q.length)}</span>
      {text.slice(idx + q.length)}
    </>
  );
};

const SearchBar = () => {
  const navigate = useNavigate();
  const currentUser = useMemo(() => getCurrentUser(), []);
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ state: '', district: '', stage: '' });
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  const hasActiveFilters = filters.state || filters.district || filters.stage;


  useEffect(() => {
    if (hasActiveFilters) {
      setShowResults(true);
    }
  }, [filters, hasActiveFilters]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        if (!query && !hasActiveFilters) {
          setExpanded(false);
        }
        setShowResults(false);
        setShowFilters(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [query, hasActiveFilters]);

  const handleExpand = () => {
    setExpanded(true);
    setShowResults(true);
    setTimeout(() => inputRef.current?.focus(), 150);
  };

  const handleInputFocus = () => {
    setShowResults(true);
  };

  const handleInputChange = (e) => {
    setQuery(e.target.value);
    setShowResults(true);
  };

  const handleClear = () => {
    setQuery('');
    setFilters({ state: '', district: '', stage: '' });
    setShowFilters(false);
    inputRef.current?.focus();
  };

  const handleCollapse = () => {
    if (!query && !hasActiveFilters) {
      setExpanded(false);
      setShowResults(false);
      setShowFilters(false);
    }
  };

  const removeFilter = (key) => {
    setFilters((prev) => ({ ...prev, [key]: '' }));
  };


  const getResults = useCallback(() => {
    let users = [...MOCK_USERS];
    try {
      const stored = JSON.parse(localStorage.getItem('userProfile') || 'null');
      if (stored && stored.name) {
        const localUser = {
          id: 'local-user',
          name: stored.name,
          role: stored.role || stored.lookingFor || 'User',
          state: stored.state || '',
          district: stored.district || '',
        };

        if (!users.find((u) => u.name === localUser.name)) {
          users.unshift(localUser);
        }
      }
    } catch { }


    let startups = [...MOCK_STARTUPS];
    try {
      const stored = JSON.parse(localStorage.getItem('myStartups') || '[]');
      if (Array.isArray(stored)) {
        stored.forEach((s) => {
          if (!startups.find((ms) => ms.id === s.id)) {
            startups.push({
              id: s.id,
              name: s.name,
              tagline: s.tagline || '',
              stage: s.stage || 'Idea',
              state: s.state || '',
            });
          }
        });
      }
    } catch { }

    const q = query.toLowerCase().trim();

    // Filter users
    let filteredUsers = users.filter((u) => {
      if (q && !u.name.toLowerCase().includes(q) && !u.role.toLowerCase().includes(q)) return false;
      if (filters.state && u.state !== filters.state) return false;
      if (filters.district && u.district !== filters.district) return false;
      return true;
    });

    // Filter startups
    let filteredStartups = startups.filter((s) => {
      if (q && !s.name.toLowerCase().includes(q) && !s.tagline.toLowerCase().includes(q)) return false;
      if (filters.state && s.state !== filters.state) return false;
      if (filters.stage && s.stage !== filters.stage) return false;
      return true;
    });

    return { users: filteredUsers, startups: filteredStartups };
  }, [query, filters]);

  const results = getResults();
  const hasResults = results.users.length > 0 || results.startups.length > 0;
  const isSearching = query.trim().length > 0 || hasActiveFilters;

  return (
    <div ref={containerRef} className="relative">

      <div className="flex items-center">
        <div
          className={`
            flex items-center overflow-hidden rounded-full border
            transition-all duration-300 ease-in-out
            ${expanded
              ? 'w-[280px] border-white/15 bg-white/[0.04] shadow-[0_0_20px_rgba(255,45,45,0.06)]'
              : 'w-9 h-9 border-white/10 hover:border-white/20 bg-white/[0.02] cursor-pointer'
            }
          `}
          onClick={!expanded ? handleExpand : undefined}
        >

          <button
            onClick={expanded ? () => inputRef.current?.focus() : handleExpand}
            className={`
              flex items-center justify-center shrink-0 transition-all cursor-pointer
              ${expanded ? 'w-9 h-9 ml-0.5' : 'w-9 h-9'}
            `}
            title="Search"
          >
            <svg
              className={`w-4 h-4 transition-colors duration-200 ${expanded ? 'text-red-400' : 'text-white/40 hover:text-white/60'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>


          {expanded && (
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={handleInputChange}
              onFocus={handleInputFocus}
              onBlur={handleCollapse}
              placeholder="Search users or startups..."
              className="flex-1 bg-transparent border-none outline-none font-mono text-[11px] text-white/80 placeholder:text-white/20 pr-2 py-2 tracking-wider"
            />
          )}


          {expanded && (
            <div className="flex items-center gap-1 pr-2 shrink-0">
              {(query || hasActiveFilters) && (
                <button
                  onClick={handleClear}
                  className="w-5 h-5 flex items-center justify-center text-white/30 hover:text-white/60 transition-colors cursor-pointer"
                  title="Clear"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
              <button
                onClick={(e) => { e.stopPropagation(); setShowFilters(!showFilters); }}
                className={`
                  w-6 h-6 flex items-center justify-center rounded-full transition-all cursor-pointer
                  ${showFilters || hasActiveFilters
                    ? 'bg-red-600/20 text-red-400'
                    : 'text-white/30 hover:text-white/50'
                  }
                `}
                title="Filters"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>


      {expanded && hasActiveFilters && (
        <div className="absolute top-full left-0 right-0 mt-1.5 flex flex-wrap gap-1.5 z-[60]">
          {filters.state && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-600/10 border border-red-600/20 font-mono text-[9px] text-red-400/80 tracking-wider uppercase">
              {filters.state}
              <button onClick={() => removeFilter('state')} className="ml-0.5 hover:text-red-300 cursor-pointer">×</button>
            </span>
          )}
          {filters.district && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-600/10 border border-blue-600/20 font-mono text-[9px] text-blue-400/80 tracking-wider uppercase">
              {filters.district}
              <button onClick={() => removeFilter('district')} className="ml-0.5 hover:text-blue-300 cursor-pointer">×</button>
            </span>
          )}
          {filters.stage && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-600/10 border border-purple-600/20 font-mono text-[9px] text-purple-400/80 tracking-wider uppercase">
              {filters.stage}
              <button onClick={() => removeFilter('stage')} className="ml-0.5 hover:text-purple-300 cursor-pointer">×</button>
            </span>
          )}
        </div>
      )}


      {expanded && showFilters && (
        <div className="absolute top-full left-0 mt-10 z-[61]">
          <SearchFilters
            filters={filters}
            setFilters={setFilters}
            states={STATES}
            districts={DISTRICTS}
            stages={STAGES}
          />
        </div>
      )}


      {expanded && showResults && isSearching && (
        <div
          className={`
            absolute top-full left-0 right-0 z-[59] border border-white/10 rounded-xl
            bg-[#0a0a0a]/95 backdrop-blur-xl shadow-[0_16px_48px_rgba(0,0,0,0.6)]
            max-h-[360px] overflow-y-auto custom-scroll
            ${hasActiveFilters ? 'mt-10' : 'mt-2'}
          `}
          onMouseDown={(e) => e.preventDefault()}
        >
          {!hasResults ? (
            <div className="flex flex-col items-center justify-center py-10">
              <div className="w-10 h-10 border border-white/10 rounded-xl flex items-center justify-center mb-3">
                <span className="text-lg opacity-20">🔍</span>
              </div>
              <p className="font-mono text-[11px] text-white/25 tracking-wider">No results found</p>
            </div>
          ) : (
            <div className="py-2">

              {results.users.length > 0 && (
                <div>
                  <div className="px-4 py-2 flex items-center gap-2">
                    <span className="font-mono text-[8px] tracking-[0.4em] uppercase text-white/20">Users</span>
                    <span className="font-mono text-[8px] text-white/15">{results.users.length}</span>
                    <div className="flex-1 h-px bg-white/5" />
                  </div>
                  {results.users.slice(0, 5).map((user) => (
                    <button
                      key={user.id}
                      onClick={() => {
                        navigate(`/dashboard/profile/${user.id}`);
                        setExpanded(false);
                        setShowResults(false);
                        setQuery('');
                      }}
                      className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-white/[0.03] transition-colors cursor-pointer text-left group"
                    >
                      <div className="w-7 h-7 rounded-full border border-red-600/30 bg-red-600/10 flex items-center justify-center shrink-0">
                        <span className="font-bebas text-[10px] text-red-400">{user.name.charAt(0)}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-mono text-[11px] text-white/70 group-hover:text-white/90 truncate transition-colors">
                          <HighlightText text={user.name} query={query} />
                        </p>
                        <p className="font-mono text-[9px] text-white/25 truncate"><HighlightText text={user.role} query={query} /></p>
                      </div>
                      {(() => {
                        const score = currentUser ? calculateMatchScore(currentUser, user) : 0;
                        return score > 0 ? <MatchBadge score={score} /> : null;
                      })()}
                      {user.state && (
                        <span className="font-mono text-[8px] text-white/15 uppercase tracking-wider shrink-0">
                          {user.state}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}


              {results.startups.length > 0 && (
                <div>
                  <div className="px-4 py-2 flex items-center gap-2">
                    <span className="font-mono text-[8px] tracking-[0.4em] uppercase text-white/20">Startups</span>
                    <span className="font-mono text-[8px] text-white/15">{results.startups.length}</span>
                    <div className="flex-1 h-px bg-white/5" />
                  </div>
                  {results.startups.slice(0, 5).map((startup) => (
                    <button
                      key={startup.id}
                      onClick={() => {
                        navigate(`/dashboard/startup/${startup.id}`);
                        setExpanded(false);
                        setShowResults(false);
                        setQuery('');
                      }}
                      className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-white/[0.03] transition-colors cursor-pointer text-left group"
                    >
                      <div className="w-7 h-7 rounded-lg border border-white/10 bg-white/[0.03] flex items-center justify-center shrink-0">
                        <span className="text-[11px]">🚀</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-mono text-[11px] text-white/70 group-hover:text-white/90 truncate transition-colors">
                          <HighlightText text={startup.name} query={query} />
                        </p>
                        <p className="font-mono text-[9px] text-white/25 truncate"><HighlightText text={startup.tagline} query={query} /></p>
                      </div>
                      {(() => {
                        const score = currentUser ? calculateStartupMatchScore(currentUser, startup) : 0;
                        return score > 0 ? <MatchBadge score={score} /> : null;
                      })()}
                      <span className={`shrink-0 font-mono text-[8px] px-2 py-0.5 rounded-full border tracking-wider uppercase ${STAGE_COLORS[startup.stage] || 'text-white/30 border-white/10'}`}>
                        {startup.stage}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
