import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../backend/auth/AuthContext';
import { searchProfiles } from '../backend/services/profileService';
import { searchStartups } from '../backend/services/startupService';
import MatchBadge from '../components/MatchBadge';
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

const STAGE_COLORS = {
  'Idea': 'border-purple-500/40 text-purple-400 bg-purple-500/10',
  'Validation': 'border-blue-500/40 text-blue-400 bg-blue-500/10',
  'MVP': 'border-amber-500/40 text-amber-400 bg-amber-500/10',
  'Early Traction': 'border-green-500/40 text-green-400 bg-green-500/10',
  'Growth': 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10',
};

const STAGE_FILTER_COLORS = {
  'Idea': { active: 'bg-purple-600/15 border-purple-500/40 text-purple-400', shadow: 'shadow-[0_0_8px_rgba(168,85,247,0.1)]' },
  'Validation': { active: 'bg-amber-600/15 border-amber-500/40 text-amber-400', shadow: 'shadow-[0_0_8px_rgba(245,158,11,0.1)]' },
  'MVP': { active: 'bg-blue-600/15 border-blue-500/40 text-blue-400', shadow: 'shadow-[0_0_8px_rgba(59,130,246,0.1)]' },
  'Early Traction': { active: 'bg-emerald-600/15 border-emerald-500/40 text-emerald-400', shadow: 'shadow-[0_0_8px_rgba(16,185,129,0.1)]' },
  'Growth': { active: 'bg-red-600/15 border-red-500/40 text-red-400', shadow: 'shadow-[0_0_8px_rgba(255,45,45,0.1)]' },
};

const SearchResults = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { profile: currentUser } = useAuth();

  // â”€â”€ Local form state (always synced from URL) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const [searchText, setSearchText] = useState(searchParams.get('q') || '');
  const [filterState, setFilterState] = useState(searchParams.get('state') || '');
  const [filterDistrict, setFilterDistrict] = useState(searchParams.get('district') || '');
  const [filterStage, setFilterStage] = useState(searchParams.get('stage') || '');

  const [users, setUsers] = useState([]);
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  // â”€â”€ Read URL params â†’ Supabase query â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const fetchResults = useCallback(async () => {
    const q = searchParams.get('q') || '';
    const state = searchParams.get('state') || '';
    const district = searchParams.get('district') || '';
    const stage = searchParams.get('stage') || '';

    // Guard: Only fetch if there's something to search
    const hasText = q.trim().length > 0;
    const hasFilters = !!(state || district || stage);

    if (!hasText && !hasFilters) {
      setUsers([]);
      setStartups([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [profileResults, startupResults] = await Promise.all([
        searchProfiles({
          query: q,
          state: state,
          district: district,
        }),
        searchStartups({
          query: q,
          state: state,
          stage: stage,
        }),
      ]);
      setUsers(profileResults);
      setStartups(startupResults);
    } catch (err) {
      console.error('[SearchResults] fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  // Re-fetch whenever URL params change
  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  // Sync local form state from URL on param change (e.g. back/forward nav)
  useEffect(() => {
    setSearchText(searchParams.get('q') || '');
    setFilterState(searchParams.get('state') || '');
    setFilterDistrict(searchParams.get('district') || '');
    setFilterStage(searchParams.get('stage') || '');
  }, [searchParams]);

  // â”€â”€ Submit search: update URL params â†’ triggers re-fetch â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const applySearch = (e) => {
    e?.preventDefault();
    const params = {};
    if (searchText.trim()) params.q = searchText.trim();
    if (filterState) params.state = filterState;
    if (filterDistrict) params.district = filterDistrict;
    if (filterStage) params.stage = filterStage;
    setSearchParams(params);
  };

  const clearAllFilters = () => {
    setFilterState('');
    setFilterDistrict('');
    setFilterStage('');
    // Keep text, clear filters and re-fetch
    const params = {};
    if (searchText.trim()) params.q = searchText.trim();
    setSearchParams(params);
  };

  // â”€â”€ Active filter pills from URL â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const activeUrlState = searchParams.get('state') || '';
  const activeUrlDistrict = searchParams.get('district') || '';
  const activeUrlStage = searchParams.get('stage') || '';
  const hasActiveUrlFilters = !!(activeUrlState || activeUrlDistrict || activeUrlStage);

  // Check if local filters differ from URL (user changed but hasn't applied)
  const localFiltersMatchUrl = (
    filterState === activeUrlState &&
    filterDistrict === activeUrlDistrict &&
    filterStage === activeUrlStage &&
    searchText === (searchParams.get('q') || '')
  );

  const hasLocalFilters = !!(filterState || filterDistrict || filterStage);
  const totalResults = users.length + startups.length;
  const queryLabel = searchParams.get('q') || '';

  return (
    <div className="max-w-4xl mx-auto px-6 pt-8 pb-20 animate-fade-in">

      {/* Header */}
      <div className="mb-8">
        <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-2">
          Search
        </p>
        <h1 className="font-bebas text-5xl md:text-7xl tracking-tight leading-none" style={{ color: 'var(--text-primary)' }}>
          SEARCH RESULTS
        </h1>
        <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-4" />
      </div>

      {/* Search Bar */}
      <form onSubmit={applySearch} className="mb-6">
        <div className="flex items-center gap-3">
          <div className="flex-1 flex items-center border border-[var(--border-primary)] rounded-xl bg-[var(--bg-input)] overflow-hidden focus-within:border-red-600/40 transition-all">
            <span className="pl-4 pr-2">
              <svg className="w-4 h-4 text-[var(--text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search by name, username, startup..."
              className="flex-1 bg-transparent border-none outline-none font-mono text-sm text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] py-3 pr-4 tracking-wider"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 border border-red-600/50 rounded-xl font-mono text-[10px] tracking-widest uppercase text-red-400 hover:bg-red-600/10 hover:shadow-[0_0_20px_rgba(255,45,45,0.15)] transition-all cursor-pointer"
          >
            Search
          </button>
        </div>
      </form>

      {/* Active filter pills (from URL â€” what's actually applied) */}
      {hasActiveUrlFilters && (
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="font-mono text-[8px] tracking-[0.3em] uppercase text-[var(--text-faint)]">Active:</span>
          {activeUrlState && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-600/10 border border-red-600/20 font-mono text-[9px] text-red-400/80 tracking-wider uppercase">
              ðŸ“ {activeUrlState}
              <button onClick={() => {
                const p = Object.fromEntries(searchParams.entries());
                delete p.state;
                setSearchParams(p);
              }} className="ml-0.5 hover:text-red-300 cursor-pointer">Ã—</button>
            </span>
          )}
          {activeUrlDistrict && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-600/10 border border-blue-600/20 font-mono text-[9px] text-blue-400/80 tracking-wider uppercase">
              ðŸ˜ {activeUrlDistrict}
              <button onClick={() => {
                const p = Object.fromEntries(searchParams.entries());
                delete p.district;
                setSearchParams(p);
              }} className="ml-0.5 hover:text-blue-300 cursor-pointer">Ã—</button>
            </span>
          )}
          {activeUrlStage && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-600/10 border border-purple-600/20 font-mono text-[9px] text-purple-400/80 tracking-wider uppercase">
              ðŸš€ {activeUrlStage}
              <button onClick={() => {
                const p = Object.fromEntries(searchParams.entries());
                delete p.stage;
                setSearchParams(p);
              }} className="ml-0.5 hover:text-purple-300 cursor-pointer">Ã—</button>
            </span>
          )}
          <button
            onClick={clearAllFilters}
            className="font-mono text-[8px] px-3 py-1 border border-[var(--border-primary)] rounded-full text-[var(--text-faint)] hover:text-[var(--text-tertiary)] hover:border-[var(--border-hover)] transition-all uppercase tracking-widest cursor-pointer"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="mb-6 space-y-4 border border-[var(--border-secondary)] rounded-xl p-4 bg-[var(--bg-surface)]">
        <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-faint)]">Filters</p>

        {/* State Filter */}
        <div>
          <p className="font-mono text-[8px] tracking-[0.4em] uppercase text-[var(--text-faint)] mb-2">State</p>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto custom-scroll">
            {STATES.map((s) => (
              <button
                key={s}
                onClick={() => setFilterState(filterState === s ? '' : s)}
                className={`px-2.5 py-1 rounded-full font-mono text-[9px] tracking-wider uppercase border transition-all duration-200 cursor-pointer ${
                  filterState === s
                    ? 'bg-red-600/15 border-red-600/40 text-red-400 shadow-[0_0_8px_rgba(255,45,45,0.1)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-primary)] text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:text-[var(--text-tertiary)]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Stage Filter */}
        <div>
          <p className="font-mono text-[8px] tracking-[0.4em] uppercase text-[var(--text-faint)] mb-2">Startup Stage</p>
          <div className="flex flex-wrap gap-1.5">
            {STAGES.map((s) => {
              const isActive = filterStage === s;
              const colors = STAGE_FILTER_COLORS[s] || { active: '', shadow: '' };
              return (
                <button
                  key={s}
                  onClick={() => setFilterStage(filterStage === s ? '' : s)}
                  className={`px-2.5 py-1 rounded-full font-mono text-[9px] tracking-wider uppercase border transition-all duration-200 cursor-pointer ${
                    isActive
                      ? `${colors.active} ${colors.shadow}`
                      : 'bg-[var(--bg-surface)] border-[var(--border-primary)] text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:text-[var(--text-tertiary)]'
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>

        {/* Apply button â€” only show when local state differs from URL */}
        <div className="flex items-center gap-3 pt-1">
          <button
            onClick={applySearch}
            disabled={localFiltersMatchUrl}
            className={`font-mono text-[9px] px-5 py-2 border rounded-full transition-all uppercase tracking-widest cursor-pointer ${
              !localFiltersMatchUrl
                ? 'border-red-600/50 bg-red-600/10 text-red-400 hover:bg-red-600/20 hover:shadow-[0_0_16px_rgba(255,45,45,0.12)] animate-pulse'
                : 'border-[var(--border-primary)] text-[var(--text-ghost)] cursor-default'
            }`}
          >
            {!localFiltersMatchUrl ? 'ðŸ” Apply Changes' : 'âœ“ Up to Date'}
          </button>
          {hasLocalFilters && (
            <button
              onClick={clearAllFilters}
              className="font-mono text-[9px] px-5 py-2 border border-[var(--border-primary)] rounded-full text-[var(--text-muted)] hover:text-[var(--text-tertiary)] hover:border-[var(--border-hover)] transition-all uppercase tracking-widest cursor-pointer"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Result Summary */}
      <div className="flex items-center gap-3 mb-6">
        <p className="font-mono text-[10px] text-[var(--text-muted)] tracking-wider">
          {loading ? 'Searching...' : `${totalResults} result${totalResults !== 1 ? 's' : ''}`}
          {queryLabel && <span className="text-red-400/60 ml-1">for "{queryLabel}"</span>}
          {hasActiveUrlFilters && <span className="text-purple-400/40 ml-1">with filters</span>}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 mb-8">
        {[
          { key: 'all', label: 'All', count: totalResults },
          { key: 'users', label: 'Users', count: users.length },
          { key: 'startups', label: 'Startups', count: startups.length },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full border font-mono text-[10px] tracking-widest uppercase transition-all duration-300 cursor-pointer ${
              activeTab === tab.key
                ? 'border-red-600/60 bg-red-600/10 text-red-400 shadow-[0_0_20px_rgba(255,45,45,0.1)]'
                : 'border-[var(--border-primary)] text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:text-[var(--text-tertiary)]'
            }`}
          >
            <span>{tab.label}</span>
            <span className="font-mono text-[8px] text-[var(--text-faint)]">{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center min-h-[30vh]">
          <div className="w-8 h-8 border border-red-600/40 flex items-center justify-center animate-pulse">
            <div className="w-4 h-4 bg-red-600/60" />
          </div>
        </div>
      )}

      {/* No Results */}
      {!loading && totalResults === 0 && (
        <div className="flex flex-col items-center justify-center min-h-[30vh] text-center">
          <div className="w-16 h-16 border border-[var(--border-primary)] rounded-2xl flex items-center justify-center mb-6">
            <span className="text-2xl opacity-20">ðŸ”</span>
          </div>
          <p className="font-mono text-sm text-[var(--text-muted)] mb-2">No results found</p>
          <p className="font-mono text-[10px] text-[var(--text-ghost)] max-w-xs">
            Try different keywords or adjust your filters.
          </p>
        </div>
      )}

      {/* Results */}
      {!loading && (
        <div className="space-y-10">

          {/* Users Section */}
          {(activeTab === 'all' || activeTab === 'users') && users.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-5">
                <span className="text-sm">ðŸ‘¤</span>
                <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--text-muted)]">
                  Users ({users.length})
                </p>
              </div>
              <div className="space-y-3">
                {users.map((user) => {
                  const score = currentUser && currentUser.id !== user.id
                    ? calculateMatchScore(currentUser, user) : 0;
                  return (
                    <button
                      key={user.id}
                      onClick={() => navigate(`/dashboard/profile/${user.id}`)}
                      className="w-full border border-[var(--border-primary)] rounded-xl bg-[var(--bg-surface)] p-5 flex items-center gap-4 hover:border-[var(--border-hover)] hover:bg-[var(--bg-input)] transition-all duration-300 cursor-pointer text-left group"
                    >
                      <div className="w-12 h-12 rounded-full border-2 border-red-600/30 bg-red-600/10 flex items-center justify-center shrink-0">
                        <span className="font-bebas text-lg text-red-400">
                          {(user.name || '?').charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-mono text-sm text-[var(--text-tertiary)] group-hover:text-[var(--text-secondary)] truncate transition-colors">
                          {user.name}
                        </p>
                        <p className="font-mono text-[10px] text-red-400/60 truncate">
                          @{user.username}
                        </p>
                        <div className="flex items-center gap-3 mt-1">
                          {user.role && (
                            <span className="font-mono text-[9px] text-[var(--text-faint)]">{user.role}</span>
                          )}
                          {user.state && (
                            <span className="font-mono text-[9px] text-[var(--text-ghost)]">{user.state}</span>
                          )}
                        </div>
                      </div>
                      {score > 0 && <MatchBadge score={score} />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Startups Section */}
          {(activeTab === 'all' || activeTab === 'startups') && startups.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-5">
                <span className="text-sm">ðŸš€</span>
                <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--text-muted)]">
                  Startups ({startups.length})
                </p>
              </div>
              <div className="space-y-3">
                {startups.map((startup) => {
                  const stageStyle = STAGE_COLORS[startup.stage] || 'border-[var(--border-hover)] text-[var(--text-tertiary)] bg-[var(--bg-surface)]';
                  const score = currentUser ? calculateStartupMatchScore(currentUser, startup) : 0;
                  return (
                    <button
                      key={startup.id}
                      onClick={() => navigate(`/dashboard/startup/${startup.id}`)}
                      className="w-full border border-[var(--border-primary)] rounded-xl bg-[var(--bg-surface)] p-5 flex items-center gap-4 hover:border-[var(--border-hover)] hover:bg-[var(--bg-input)] transition-all duration-300 cursor-pointer text-left group"
                    >
                      <div className="w-12 h-12 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-input)] flex items-center justify-center shrink-0">
                        <span className="text-lg">ðŸš€</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-mono text-sm text-[var(--text-tertiary)] group-hover:text-[var(--text-secondary)] truncate transition-colors">
                          {startup.name}
                        </p>
                        <p className="font-mono text-[10px] text-[var(--text-muted)] truncate">
                          {startup.tagline}
                        </p>
                        <div className="flex items-center gap-3 mt-1">
                          {startup.profiles?.name && (
                            <span
                              onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/profile/${startup.owner_id}`); }}
                              className="font-mono text-[9px] text-red-400/50 hover:text-red-400 transition-colors cursor-pointer"
                            >
                              by {startup.profiles.name}
                            </span>
                          )}
                          {startup.location_state && (
                            <span className="font-mono text-[9px] text-[var(--text-ghost)]">{startup.location_state}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {score > 0 && <MatchBadge score={score} />}
                        <span className={`px-3 py-1 rounded-full border font-mono text-[9px] tracking-widest uppercase ${stageStyle}`}>
                          {startup.stage}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchResults;
