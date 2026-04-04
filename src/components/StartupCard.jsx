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
  const stageStyle = STAGE_COLORS[startup.stage] || 'border-white/20 text-white/50 bg-white/5';

  // Normalize field names (support both camelCase and snake_case from DB)
  const isPublicSolution = startup.isPublicSolution ?? startup.is_public_solution ?? false;
  const createdAt = startup.createdAt ?? startup.created_at;

  return (
    <div
      onClick={onClick}
      className={`border border-white/10 rounded-2xl bg-white/[0.02] backdrop-blur-sm p-6 md:p-8 hover:border-white/15 hover:bg-white/[0.03] transition-all duration-300 group ${onClick ? 'cursor-pointer' : ''}`}
    >


      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-bebas text-2xl tracking-wide text-white group-hover:text-red-400 transition-colors truncate">
            {startup.name}
          </h3>
          <p className="font-mono text-xs text-white/40 mt-1 truncate">
            {startup.tagline}
          </p>
        </div>
        <span className={`shrink-0 ml-4 px-3 py-1 rounded-full border font-mono text-[9px] tracking-widest uppercase ${stageStyle}`}>
          {startup.stage}
        </span>
      </div>


      <div className="h-px bg-white/5 my-4" />


      {startup.description && (
        <p className="font-mono text-xs text-white/30 leading-relaxed line-clamp-2 mb-4">
          {startup.description}
        </p>
      )}


      {showSolution && (
        <div className="mt-3">
          {isPublicSolution && startup.solution ? (
            <div className="bg-white/[0.02] border border-white/5 rounded-xl px-4 py-3">
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-green-500/60 mb-2">
                🌐 Solution
              </p>
              <p className="font-mono text-xs text-white/35 leading-relaxed line-clamp-3">
                {startup.solution}
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-4 py-3 bg-white/[0.02] border border-white/5 rounded-xl">
              <span className="text-amber-400/60 text-sm">🔒</span>
              <span className="font-mono text-[10px] text-amber-400/50 tracking-wider uppercase">
                Solution hidden
              </span>
            </div>
          )}
        </div>
      )}


      <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5">
        {createdAt ? (
          <p className="font-mono text-[9px] text-white/15 tracking-wider">
            Launched {new Date(createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        ) : <div />}

        {matchScore > 0 && <MatchBadge score={matchScore} />}
      </div>
    </div>
  );
};

export default StartupCard;
