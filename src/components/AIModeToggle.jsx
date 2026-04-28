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
        className="w-full flex items-center justify-between gap-3 px-3 py-3 rounded-lg border transition-all duration-200 cursor-pointer"
        style={{
          borderColor: isAIPage ? 'var(--border-active)' : 'var(--border-primary)',
          backgroundColor: isAIPage ? 'var(--bg-surface)' : 'transparent',
        }}
      >
        <div className="flex items-center gap-2.5">
          <Lightbulb
            size={16}
            strokeWidth={1.75}
            style={{ color: isAIPage ? 'var(--accent)' : 'var(--text-muted)' }}
          />
          <div className="text-left">
            <p
              className="text-[12px] tracking-wide font-medium"
              style={{ color: isAIPage ? 'var(--accent)' : 'var(--text-secondary)' }}
            >
              AI Mode
            </p>
            {isAIPage && (
              <p className="text-[9px] tracking-wider uppercase mt-0.5 font-medium" style={{ color: 'var(--text-muted)' }}>
                Active
              </p>
            )}
          </div>
        </div>

        {/* Toggle switch */}
        <div
          className="relative w-9 h-5 rounded-full transition-all duration-200 shrink-0"
          style={{
            backgroundColor: isAIPage ? 'rgba(var(--accent-rgb), 0.25)' : 'var(--bg-surface-active)',
          }}
        >
          <div
            className="absolute top-0.5 w-4 h-4 rounded-full transition-all duration-200 ease-in-out"
            style={{
              left: isAIPage ? '18px' : '2px',
              backgroundColor: isAIPage ? 'var(--accent)' : 'var(--text-muted)',
            }}
          />
        </div>
      </button>
    </div>
  );
};

export default AIModeToggle;
