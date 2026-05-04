import React from 'react';
import MatchBadge from './MatchBadge';

const STAGE_COLORS = {
  'Idea': 'border-purple-500/40 text-purple-400 bg-purple-500/10',
  'Validation': 'border-blue-500/40 text-blue-400 bg-blue-500/10',
  'MVP': 'border-amber-500/40 text-amber-400 bg-amber-500/10',
  'Early Traction': 'border-green-500/40 text-green-400 bg-green-500/10',
  'Growth': 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10',
};

const StartupCard = ({ startup, showSolution = true, onClick, matchScore = 0 }) => {
  const stageStyle = STAGE_COLORS[startup.stage] || 'border-[var(--border-hover)] text-[var(--text-tertiary)] bg-[var(--bg-surface-active)]';

  // Normalize field names (support both camelCase and snake_case from DB)
  const isPublicSolution = startup.isPublicSolution ?? startup.is_public_solution ?? false;
  const createdAt = startup.createdAt ?? startup.created_at;

  return (
    <div
      onClick={onClick}
      className={`rounded-2xl p-6 md:p-8 transition-all duration-200 group ${onClick ? 'cursor-pointer' : ''}`}
      style={{
        backgroundColor: 'var(--card-bg)',
        border: '1px solid var(--border-primary)',
        boxShadow: 'var(--shadow-card)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--border-hover)';
        e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)';
        e.currentTarget.style.boxShadow = 'var(--shadow-card-hover)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border-primary)';
        e.currentTarget.style.backgroundColor = 'var(--card-bg)';
        e.currentTarget.style.boxShadow = 'var(--shadow-card)';
      }}
    >


      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <h3
            className="text-xl font-bold tracking-wide transition-colors truncate group-hover:text-[var(--accent)]"
            style={{ color: 'var(--text-primary)', fontWeight: 600 }}
          >
            {startup.name}
          </h3>
          <p className="font-mono text-xs mt-1 truncate" style={{ color: 'var(--text-secondary)' }}>
            {startup.tagline}
          </p>
        </div>
        <span className={`shrink-0 ml-4 px-3 py-1 rounded-full border font-mono text-[9px] tracking-widest uppercase ${stageStyle}`}>
          {startup.stage}
        </span>
      </div>


      <div className="h-px my-4" style={{ backgroundColor: 'var(--border-secondary)' }} />


      {startup.description && (
        <p className="font-mono text-xs leading-relaxed line-clamp-2 mb-4" style={{ color: 'var(--text-secondary)' }}>
          {startup.description}
        </p>
      )}


      {showSolution && (
        <div className="mt-3">
          {isPublicSolution && startup.solution ? (
            <div className="rounded-xl px-4 py-3" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-primary)' }}>
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase mb-2" style={{ color: 'var(--accent)' }}>
                🌐 Solution
              </p>
              <p className="font-mono text-xs leading-relaxed line-clamp-3" style={{ color: 'var(--text-secondary)' }}>
                {startup.solution}
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-primary)' }}>
              <span className="text-amber-400 text-sm">🔒</span>
              <span className="font-mono text-[10px] tracking-wider uppercase" style={{ color: 'var(--text-muted)' }}>
                Solution hidden
              </span>
            </div>
          )}
        </div>
      )}


      <div className="flex items-center justify-between mt-4 pt-3" style={{ borderTop: '1px solid var(--border-secondary)' }}>
        <div className="flex items-center gap-3">
          {createdAt ? (
            <p className="font-mono text-[9px] tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Launched {new Date(createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          ) : <div />}
          {startup.open_roles && startup.open_roles.length > 0 && (
            <span className="px-2.5 py-0.5 rounded-full border border-amber-500/20 bg-amber-500/[0.06] font-mono text-[8px] tracking-wider text-amber-400/60">
              {startup.open_roles.length} open position{startup.open_roles.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {matchScore > 0 && <MatchBadge score={matchScore} />}
      </div>
    </div>
  );
};

export default StartupCard;
