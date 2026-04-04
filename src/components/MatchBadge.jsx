import React from 'react';


const MatchBadge = ({ score, variant = 'badge' }) => {
  if (!score || score <= 0) return null;

  if (variant === 'banner') {
    return (
      <div className="flex items-center gap-3 px-5 py-3 rounded-xl border border-red-600/30 bg-red-600/[0.06] backdrop-blur-sm shadow-[0_0_20px_rgba(220,38,38,0.08)]">

        <div className="relative w-10 h-10 shrink-0">
          <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
            <circle
              cx="18" cy="18" r="15.5"
              fill="none"
              stroke="var(--border-secondary)"
              strokeWidth="3"
            />
            <circle
              cx="18" cy="18" r="15.5"
              fill="none"
              stroke="rgba(220,38,38,0.7)"
              strokeWidth="3"
              strokeDasharray={`${score * 0.975} 100`}
              strokeLinecap="round"
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-mono text-[9px] font-bold text-red-400">
            {score}
          </span>
        </div>

        <div className="flex flex-col">
          <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-red-500/60">
            Compatibility
          </span>
          <span className="font-bebas text-lg tracking-wide text-red-400">
            🔥 {score}% Match
          </span>
        </div>
      </div>
    );
  }


  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-red-600/30 bg-red-600/[0.08] font-mono text-[9px] tracking-widest uppercase text-red-400 whitespace-nowrap shadow-[0_0_12px_rgba(220,38,38,0.12)]">
      <span className="text-[10px]">🔥</span>
      {score}% Match
    </span>
  );
};

export default MatchBadge;
