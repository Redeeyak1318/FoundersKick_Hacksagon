import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../backend/auth/AuthContext';
import { searchProfiles } from '../backend/services/profileService';
import { searchStartups } from '../backend/services/startupService';
import SearchFilters from './SearchFilters';
import MatchBadge from './MatchBadge';
import { calculateMatchScore, calculateStartupMatchScore } from '../utils/matchScore';

const STAGES = ['Idea', 'Validation', 'MVP', 'Early Traction', 'Growth'];
const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
  'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];
const DISTRICTS = [];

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
  const { profile: currentUser } = useAuth();
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ state: '', district: '', stage: '' });
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  // Supabase search results
  const [searchUsers, setSearchUsers] = useState([]);
  const [searchStartupsData, setSearchStartupsData] = useState([]);
  const [searching, setSearching] = useState(false);

  // Debounce timer
  const debounceRef = useRef(null);

  const hasActiveFilters = !!(filters.state || filters.district || filters.stage);
  const hasSearch = query.trim().length > 0;
  const isSearchActive = hasSearch || hasActiveFilters;

  // ── Perform Supabase search (debounced) ────────────────────────────
  const performSearch = useCallback(async (q, f) => {
    const hasQuery = q.trim().length > 0;
    const hasFilters = !!(f.state || f.district || f.stage);

    // Only clear results if there's truly nothing to search for
    if (!hasQuery && !hasFilters) {
      setSearchUsers([]);
      setSearchStartupsData([]);
      return;
    }

    setSearching(true);
    try {
      const [users, startups] = await Promise.all([
        searchProfiles({
          query: q.trim(),
          state: f.state || '',
          district: f.district || '',
        }),
        searchStartups({
          query: q.trim(),
          state: f.state || '',
          stage: f.stage || '',
        }),
      ]);
      setSearchUsers(users);
      setSearchStartupsData(startups);
    } catch (err) {
      console.error('[SearchBar] search error:', err);
    } finally {
      setSearching(false);
    }
  }, []);

  // Trigger search on query or filter change (debounced 300ms)
  useEffect(() => {
    if (!expanded) return;

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      performSearch(query, filters);
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, filters, expanded, performSearch]);

  // Show results when filters change
  useEffect(() => {
    if (hasActiveFilters) {
      setShowResults(true);
    }
  }, [filters, hasActiveFilters]);

  // Click outside — closes dropdown and filter panel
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

  // ── Navigate to full-page results on Enter ─────────────────────────
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      navigateToFullResults();
    }
  };

  const navigateToFullResults = () => {
    // Build URL with ALL active params — text + filter popup values
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (filters.state) params.set('state', filters.state);
    if (filters.district) params.set('district', filters.district);
    if (filters.stage) params.set('stage', filters.stage);

    // Only navigate if there's something to search for
    if (!query.trim() && !filters.state && !filters.district && !filters.stage) {
      return;
    }

    setExpanded(false);
    setShowResults(false);
    setShowFilters(false);
    navigate(`/dashboard/search?${params.toString()}`);
  };

  const handleClear = () => {
    setQuery('');
    setFilters({ state: '', district: '', stage: '' });
    setShowFilters(false);
    setSearchUsers([]);
    setSearchStartupsData([]);
    inputRef.current?.focus();
  };

  // FIXED: Don't collapse when filter panel is open
  const handleBlur = (e) => {
    if (containerRef.current?.contains(e.relatedTarget)) return;
    if (showFilters) return;
    if (query || hasActiveFilters) return;
    setTimeout(() => {
      if (!showFilters && !query && !hasActiveFilters) {
        setExpanded(false);
        setShowResults(false);
      }
    }, 200);
  };

  const removeFilter = (key) => {
    setFilters((prev) => ({ ...prev, [key]: '' }));
  };

  const hasResults = searchUsers.length > 0 || searchStartupsData.length > 0;

  return (
    <div ref={containerRef} className="relative">

      <div className="flex items-center">
        <div
          className={`
            flex items-center overflow-hidden rounded-full border
            transition-all duration-300 ease-in-out
            ${expanded
              ? 'w-[280px]'
              : 'w-9 h-9 cursor-pointer'
            }
          `}
          style={{
            borderColor: expanded ? 'var(--border-active)' : 'var(--border-primary)',
            backgroundColor: expanded ? 'var(--bg-surface)' : 'var(--bg-surface)',
          }}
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
              className={`w-4 h-4 transition-colors duration-200 ${expanded ? 'text-red-400' : ''}`}
              style={!expanded ? { color: 'var(--text-muted)' } : undefined}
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
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              placeholder="Search users or startups..."
              className="flex-1 bg-transparent border-none outline-none font-mono text-[11px] pr-2 py-2 tracking-wider"
              style={{
                color: 'var(--text-secondary)',
              }}
            />
          )}

          {expanded && (
            <div className="flex items-center gap-1 pr-2 shrink-0">
              {(query || hasActiveFilters) && (
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleClear}
                  className="w-5 h-5 flex items-center justify-center transition-colors cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                  title="Clear"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => { e.stopPropagation(); setShowFilters(!showFilters); }}
                className={`
                  w-6 h-6 flex items-center justify-center rounded-full transition-all cursor-pointer
                  ${showFilters || hasActiveFilters
                    ? 'bg-red-600/20 text-red-400'
                    : ''
                  }
                `}
                style={!(showFilters || hasActiveFilters) ? { color: 'var(--text-muted)' } : undefined}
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

      {/* Active filter pills */}
      {expanded && hasActiveFilters && (
        <div className="absolute top-full left-0 right-0 mt-1.5 flex flex-wrap gap-1.5 z-[60]">
          {filters.state && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[9px] tracking-wider uppercase" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-primary)', color: 'var(--text-muted)' }}>
              {filters.state}
              <button onClick={() => removeFilter('state')} className="ml-0.5 cursor-pointer" style={{ color: 'var(--text-faint)' }}>×</button>
            </span>
          )}
          {filters.district && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[9px] tracking-wider uppercase" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-primary)', color: 'var(--text-muted)' }}>
              {filters.district}
              <button onClick={() => removeFilter('district')} className="ml-0.5 cursor-pointer" style={{ color: 'var(--text-faint)' }}>×</button>
            </span>
          )}
          {filters.stage && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[9px] tracking-wider uppercase" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-primary)', color: 'var(--text-muted)' }}>
              {filters.stage}
              <button onClick={() => removeFilter('stage')} className="ml-0.5 cursor-pointer" style={{ color: 'var(--text-faint)' }}>×</button>
            </span>
          )}
        </div>
      )}

      {/* Filter Panel */}
      {expanded && showFilters && (
        <div
          className={`absolute top-full left-0 z-[61] ${hasActiveFilters ? 'mt-10' : 'mt-2'}`}
          onMouseDown={(e) => e.preventDefault()}
        >
          <SearchFilters
            filters={filters}
            setFilters={setFilters}
            states={STATES}
            districts={DISTRICTS}
            stages={STAGES}
          />
          {/* Search button inside filter panel */}
          <button
            onClick={navigateToFullResults}
            disabled={!isSearchActive}
            className="mt-2 w-[300px] py-2.5 rounded-lg border font-mono text-[10px] tracking-widest uppercase transition-all duration-200 cursor-pointer"
            style={{
              borderColor: isSearchActive ? 'var(--border-hover)' : 'var(--border-primary)',
              color: isSearchActive ? 'var(--text-secondary)' : 'var(--text-ghost)',
              backgroundColor: isSearchActive ? 'var(--bg-surface-hover)' : 'transparent',
            }}
          >
            Search with Filters
          </button>
        </div>
      )}

      {/* Results Dropdown */}
      {expanded && showResults && isSearchActive && !showFilters && (
        <div
          className={`
            absolute top-full left-0 right-0 z-[59] rounded-xl
            backdrop-blur-xl
            max-h-[360px] overflow-y-auto custom-scroll
            ${hasActiveFilters ? 'mt-10' : 'mt-2'}
          `}
          style={{
            backgroundColor: 'var(--bg-dropdown)',
            border: '1px solid var(--border-primary)',
            boxShadow: 'var(--shadow-elevated)',
          }}
          onMouseDown={(e) => e.preventDefault()}
        >
          {searching ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-5 h-5 border border-red-600/40 flex items-center justify-center animate-pulse">
                <div className="w-2.5 h-2.5 bg-red-600/60" />
              </div>
              <span className="ml-3 font-mono text-[10px] tracking-wider" style={{ color: 'var(--text-muted)' }}>Searching...</span>
            </div>
          ) : !hasResults ? (
            <div className="flex flex-col items-center justify-center py-10">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ border: '1px solid var(--border-primary)' }}>
                <span className="text-sm" style={{ color: 'var(--text-muted)' }}>?</span>
              </div>
              <p className="font-mono text-[11px] tracking-wider" style={{ color: 'var(--text-muted)' }}>No results found</p>
              {hasActiveFilters && (
                <p className="font-mono text-[9px] mt-1" style={{ color: 'var(--text-muted)' }}>Try adjusting your filters</p>
              )}
            </div>
          ) : (
            <div className="py-2">

              {/* User Results */}
              {searchUsers.length > 0 && (
                <div>
                  <div className="px-4 py-2 flex items-center gap-2">
                    <span className="font-mono text-[8px] tracking-[0.4em] uppercase font-medium" style={{ color: 'var(--text-muted)' }}>Users</span>
                    <span className="font-mono text-[8px] font-medium" style={{ color: 'var(--text-muted)' }}>{searchUsers.length}</span>
                    <div className="flex-1 h-px" style={{ backgroundColor: 'var(--border-secondary)' }} />
                  </div>
                  {searchUsers.slice(0, 5).map((user) => (
                    <button
                      key={user.id}
                      onClick={() => {
                        navigate(`/dashboard/profile/${user.id}`);
                        setExpanded(false);
                        setShowResults(false);
                        setQuery('');
                      }}
                      className="w-full px-4 py-2.5 flex items-center gap-3 transition-colors cursor-pointer text-left group"
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                    >
                      <div className="w-7 h-7 rounded-full border border-red-600/30 bg-red-600/10 flex items-center justify-center shrink-0">
                        <span className="font-bebas text-[10px] text-red-400">{(user.name || '?').charAt(0)}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-mono text-[11px] truncate transition-colors" style={{ color: 'var(--text-secondary)' }}>
                          <HighlightText text={user.name} query={query} />
                        </p>
                        <p className="font-mono text-[9px] truncate" style={{ color: 'var(--text-muted)' }}>
                          @<HighlightText text={user.username || ''} query={query} />
                        </p>
                      </div>
                      {(() => {
                        const score = currentUser ? calculateMatchScore(currentUser, user) : 0;
                        return score > 0 ? <MatchBadge score={score} /> : null;
                      })()}
                      {user.state && (
                        <span className="font-mono text-[8px] uppercase tracking-wider shrink-0" style={{ color: 'var(--text-muted)' }}>
                          {user.state}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {/* Startup Results */}
              {searchStartupsData.length > 0 && (
                <div>
                  <div className="px-4 py-2 flex items-center gap-2">
                    <span className="font-mono text-[8px] tracking-[0.4em] uppercase font-medium" style={{ color: 'var(--text-muted)' }}>Startups</span>
                    <span className="font-mono text-[8px] font-medium" style={{ color: 'var(--text-muted)' }}>{searchStartupsData.length}</span>
                    <div className="flex-1 h-px" style={{ backgroundColor: 'var(--border-secondary)' }} />
                  </div>
                  {searchStartupsData.slice(0, 5).map((startup) => (
                    <button
                      key={startup.id}
                      onClick={() => {
                        navigate(`/dashboard/startup/${startup.id}`);
                        setExpanded(false);
                        setShowResults(false);
                        setQuery('');
                      }}
                      className="w-full px-4 py-2.5 flex items-center gap-3 transition-colors cursor-pointer text-left group"
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                    >
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ border: '1px solid var(--border-primary)', backgroundColor: 'var(--bg-surface)' }}>
                        <span className="text-[10px]" style={{ color: 'var(--text-faint)' }}>●</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-mono text-[11px] truncate transition-colors" style={{ color: 'var(--text-secondary)' }}>
                          <HighlightText text={startup.name} query={query} />
                        </p>
                        <p className="font-mono text-[9px] truncate" style={{ color: 'var(--text-muted)' }}><HighlightText text={startup.tagline || ''} query={query} /></p>
                      </div>
                      {(() => {
                        const score = currentUser ? calculateStartupMatchScore(currentUser, startup) : 0;
                        return score > 0 ? <MatchBadge score={score} /> : null;
                      })()}
                      <span className={`shrink-0 font-mono text-[8px] px-2 py-0.5 rounded-full border tracking-wider uppercase ${STAGE_COLORS[startup.stage] || 'text-[var(--text-muted)] border-[var(--border-primary)]'}`}>
                        {startup.stage}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* "View all" link to full-page results */}
              <div className="px-4 pt-2 pb-3 mt-2" style={{ borderTop: '1px solid var(--border-secondary)' }}>
                <button
                  onClick={navigateToFullResults}
                  className="w-full text-center font-mono text-[10px] tracking-widest uppercase py-2 transition-colors cursor-pointer"
                  style={{ color: 'var(--accent)' }}
                >
                  View All Results →
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
