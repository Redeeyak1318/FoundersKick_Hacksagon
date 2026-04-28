import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Lightbulb } from 'lucide-react';

const AIModeToggle = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAIPage = location.pathname === '/dashboard/ai';

  const handleClick = () => {
    navigate(isAIPage ? '/dashboard' : '/dashboard/ai');
  };

  return (
    <div className="px-3">
      <button
        onClick={handleClick}
        className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl transition-all duration-200 cursor-pointer"
        style={{
          border: isAIPage
            ? '1px solid var(--border-active)'
            : '1px solid var(--border-primary)',
          backgroundColor: isAIPage
            ? 'rgba(var(--accent-rgb), 0.06)'
            : 'var(--bg-surface)',
          boxShadow: isAIPage ? 'var(--shadow-accent-glow)' : 'var(--shadow-button)',
        }}
        onMouseEnter={(e) => {
          if (!isAIPage) {
            e.currentTarget.style.borderColor = 'var(--border-hover)';
            e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)';
            e.currentTarget.style.boxShadow = 'var(--shadow-card)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isAIPage) {
            e.currentTarget.style.borderColor = 'var(--border-primary)';
            e.currentTarget.style.backgroundColor = 'var(--bg-surface)';
            e.currentTarget.style.boxShadow = 'var(--shadow-button)';
          }
        }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{
              backgroundColor: isAIPage
                ? 'rgba(var(--accent-rgb), 0.15)'
                : 'var(--bg-surface-active)',
            }}
          >
            <Lightbulb
              size={15}
              strokeWidth={2}
              style={{ color: isAIPage ? 'var(--accent)' : 'var(--text-muted)' }}
            />
          </div>
          <div className="text-left">
            <p
              className="text-[12px] tracking-wide font-semibold"
              style={{ color: isAIPage ? 'var(--accent)' : 'var(--text-primary)' }}
            >
              AI Mode
            </p>
            {isAIPage && (
              <p className="text-[9px] tracking-wider uppercase mt-0.5 font-semibold" style={{ color: 'var(--accent-hover)' }}>
                Active
              </p>
            )}
          </div>
        </div>

        {/* Toggle switch */}
        <div
          className="relative w-10 h-[22px] rounded-full transition-all duration-200 shrink-0"
          style={{
            backgroundColor: isAIPage ? 'rgba(var(--accent-rgb), 0.3)' : 'var(--bg-tertiary)',
            border: `1px solid ${isAIPage ? 'rgba(var(--accent-rgb), 0.4)' : 'var(--border-primary)'}`,
          }}
        >
          <div
            className="absolute top-[2px] w-4 h-4 rounded-full transition-all duration-200 ease-in-out"
            style={{
              left: isAIPage ? '20px' : '2px',
              backgroundColor: isAIPage ? 'var(--accent)' : 'var(--text-muted)',
              boxShadow: isAIPage
                ? '0 0 6px rgba(var(--accent-rgb), 0.4)'
                : '0 1px 2px rgba(0, 0, 0, 0.2)',
            }}
          />
        </div>
      </button>
    </div>
  );
};

export default AIModeToggle;
