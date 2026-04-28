import React from 'react';


const MatchBadge = ({ score, variant = 'badge' }) => {
  if (!score || score <= 0) return null;

  if (variant === 'banner') {
    return (
      <div
        className="flex items-center gap-3 px-5 py-3 rounded-xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-primary)',
        }}
      >
        <div className="relative w-10 h-10 shrink-0">
          <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
            <circle
              cx="18" cy="18" r="15.5"
              fill="none"
              stroke="var(--border-primary)"
              strokeWidth="3"
            />
            <circle
              cx="18" cy="18" r="15.5"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="3"
              strokeDasharray={`${score * 0.975} 100`}
              strokeLinecap="round"
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold" style={{ color: 'var(--accent)' }}>
            {score}
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[10px] tracking-wider uppercase font-medium" style={{ color: 'var(--text-muted)' }}>
            Compatibility
          </span>
          <span className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            {score}% Match
          </span>
        </div>
      </div>
    );
  }


  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] tracking-wider uppercase font-medium whitespace-nowrap"
      style={{
        borderColor: 'var(--border-primary)',
        backgroundColor: 'var(--bg-surface)',
        color: 'var(--accent)',
      }}
    >
      {score}% Match
    </span>
  );
};

export default MatchBadge;
