import React from 'react';

const VisibilityToggle = ({ isPublic, onToggle }) => {
  return (
    <div className="flex flex-col gap-3">
      <span className="font-mono text-[9px] tracking-[0.3em] uppercase" style={{ color: 'var(--text-muted)' }}>
        Solution Visibility
      </span>
      <div className="flex items-center gap-3">

        <button
          type="button"
          onClick={onToggle}
          className="relative w-14 h-7 rounded-full border transition-all duration-400 cursor-pointer focus:outline-none"
          style={{
            borderColor: isPublic ? 'rgba(34,197,94,0.5)' : 'rgba(245,158,11,0.5)',
            backgroundColor: isPublic ? 'rgba(34,197,94,0.1)' : 'rgba(245,158,11,0.1)',
            boxShadow: isPublic
              ? '0 0 16px rgba(34,197,94,0.15)'
              : '0 0 16px rgba(245,158,11,0.15)',
          }}
        >

          <span
            className="absolute top-1 w-5 h-5 rounded-full transition-all duration-300"
            style={{
              left: isPublic ? 'calc(100% - 1.5rem)' : '0.25rem',
              backgroundColor: isPublic ? '#22c55e' : '#f59e0b',
              boxShadow: isPublic
                ? '0 0 8px rgba(34,197,94,0.5)'
                : '0 0 8px rgba(245,158,11,0.5)',
            }}
          />
        </button>


        <span
          className={`
            font-mono text-[10px] tracking-widest uppercase transition-colors duration-300
            ${isPublic ? 'text-green-400' : 'text-amber-400'}
          `}
        >
          {isPublic ? '🌐 Public' : '🔒 Private'}
        </span>
      </div>

      <p className="font-mono text-[9px] leading-relaxed" style={{ color: 'var(--text-faint)' }}>
        {isPublic
          ? 'Your solution will be visible to everyone in listings.'
          : 'Your solution will be hidden from public listings.'}
      </p>
    </div>
  );
};

export default VisibilityToggle;
