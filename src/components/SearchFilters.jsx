import React from 'react';

const SearchFilters = ({ filters, setFilters, states, districts, stages }) => {
  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: prev[key] === value ? '' : value }));
  };

  return (
    <div
      className="w-[300px] rounded-xl backdrop-blur-xl p-4 animate-fade-in"
      style={{
        backgroundColor: 'var(--bg-dropdown)',
        border: '1px solid var(--border-primary)',
        boxShadow: 'var(--shadow-elevated)',
      }}
    >

      <div className="mb-4">
        <p className="font-mono text-[8px] tracking-[0.4em] uppercase mb-2.5" style={{ color: 'var(--text-faint)' }}>State</p>
        <div className="flex flex-wrap gap-1.5">
          {states.map((state) => (
            <button
              key={state}
              onClick={() => updateFilter('state', state)}
              className={`
                px-2.5 py-1 rounded-full font-mono text-[9px] tracking-wider uppercase
                border transition-all duration-200 cursor-pointer
                ${filters.state === state
                  ? 'bg-red-600/15 border-red-600/40 text-red-400 shadow-[0_0_8px_rgba(255,45,45,0.1)]'
                  : ''
                }
              `}
              style={filters.state !== state ? {
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-primary)',
                color: 'var(--text-muted)',
              } : undefined}
            >
              {state}
            </button>
          ))}
        </div>
      </div>


      <div className="mb-4">
        <p className="font-mono text-[8px] tracking-[0.4em] uppercase mb-2.5" style={{ color: 'var(--text-faint)' }}>District</p>
        <div className="flex flex-wrap gap-1.5">
          {districts.map((district) => (
            <button
              key={district}
              onClick={() => updateFilter('district', district)}
              className={`
                px-2.5 py-1 rounded-full font-mono text-[9px] tracking-wider uppercase
                border transition-all duration-200 cursor-pointer
                ${filters.district === district
                  ? 'bg-blue-600/15 border-blue-600/40 text-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.1)]'
                  : ''
                }
              `}
              style={filters.district !== district ? {
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-primary)',
                color: 'var(--text-muted)',
              } : undefined}
            >
              {district}
            </button>
          ))}
        </div>
      </div>


      <div>
        <p className="font-mono text-[8px] tracking-[0.4em] uppercase mb-2.5" style={{ color: 'var(--text-faint)' }}>Development Stage</p>
        <div className="flex flex-wrap gap-1.5">
          {stages.map((stage) => {
            const isActive = filters.stage === stage;
            const colorMap = {
              'Idea': { active: 'bg-purple-600/15 border-purple-500/40 text-purple-400', shadow: 'shadow-[0_0_8px_rgba(168,85,247,0.1)]' },
              'Validation': { active: 'bg-amber-600/15 border-amber-500/40 text-amber-400', shadow: 'shadow-[0_0_8px_rgba(245,158,11,0.1)]' },
              'MVP': { active: 'bg-blue-600/15 border-blue-500/40 text-blue-400', shadow: 'shadow-[0_0_8px_rgba(59,130,246,0.1)]' },
              'Early Traction': { active: 'bg-emerald-600/15 border-emerald-500/40 text-emerald-400', shadow: 'shadow-[0_0_8px_rgba(16,185,129,0.1)]' },
              'Growth': { active: 'bg-red-600/15 border-red-500/40 text-red-400', shadow: 'shadow-[0_0_8px_rgba(255,45,45,0.1)]' },
            };
            const colors = colorMap[stage] || { active: '', shadow: '' };

            return (
              <button
                key={stage}
                onClick={() => updateFilter('stage', stage)}
                className={`
                  px-2.5 py-1 rounded-full font-mono text-[9px] tracking-wider uppercase
                  border transition-all duration-200 cursor-pointer
                  ${isActive
                    ? `${colors.active} ${colors.shadow}`
                    : ''
                  }
                `}
                style={!isActive ? {
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-primary)',
                  color: 'var(--text-muted)',
                } : undefined}
              >
                {stage}
              </button>
            );
          })}
        </div>
      </div>


      {(filters.state || filters.district || filters.stage) && (
        <button
          onClick={() => setFilters({ state: '', district: '', stage: '' })}
          className="mt-4 w-full py-2 rounded-lg font-mono text-[9px] tracking-widest uppercase transition-all cursor-pointer"
          style={{
            border: '1px solid var(--border-primary)',
            color: 'var(--text-muted)',
          }}
        >
          Clear All Filters
        </button>
      )}
    </div>
  );
};

export default SearchFilters;
