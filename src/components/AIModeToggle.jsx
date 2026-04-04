import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const AIModeToggle = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAIPage = location.pathname === '/dashboard/ai';

  const handleClick = () => {
    if (isAIPage) {
      navigate('/dashboard');
    } else {
      navigate('/dashboard/ai');
    }
  };

  return (
    <div className="px-3">
      <button
        onClick={handleClick}
        className={`
          w-full flex items-center justify-between gap-3 px-3 py-3 rounded-xl
          border transition-all duration-500 cursor-pointer group
          ${isAIPage
            ? 'border-red-600/40 bg-red-600/[0.07] shadow-[0_0_24px_rgba(255,45,45,0.1),inset_0_0_16px_rgba(255,45,45,0.04)]'
            : ''
          }
        `}
        style={!isAIPage ? {
          borderColor: 'var(--border-primary)',
          backgroundColor: 'var(--bg-surface)',
        } : undefined}
      >

        <div className="flex items-center gap-2.5">
          <div className="relative w-5 h-5 flex items-center justify-center transition-all duration-500">

            {isAIPage && (
              <div className="absolute inset-0 rounded-full bg-red-500/20 animate-pulse" />
            )}
            <svg
              className={`w-4 h-4 relative z-10 transition-colors duration-300 ${isAIPage ? 'text-red-400' : ''}`}
              style={!isAIPage ? { color: 'var(--text-faint)' } : undefined}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
              />
            </svg>
          </div>
          <div className="text-left">
            <p
              className={`font-mono text-[11px] tracking-wider uppercase transition-colors duration-300 ${isAIPage ? 'text-red-400' : ''}`}
              style={!isAIPage ? { color: 'var(--text-muted)' } : undefined}
            >
              AI Mode
            </p>
            {isAIPage && (
              <p className="font-mono text-[8px] tracking-[0.3em] uppercase text-red-500/50 mt-0.5 animate-fade-in">
                AI Active
              </p>
            )}
          </div>
        </div>


        <div className={`
          relative w-9 h-5 rounded-full transition-all duration-300 shrink-0
          ${isAIPage
            ? 'bg-red-600/30 shadow-[0_0_12px_rgba(255,45,45,0.2)]'
            : ''
          }
        `}
          style={!isAIPage ? { backgroundColor: 'var(--bg-surface-active)' } : undefined}
        >
          <div className={`
            absolute top-0.5 w-4 h-4 rounded-full transition-all duration-300 ease-in-out
            ${isAIPage
              ? 'left-[18px] bg-red-500 shadow-[0_0_8px_rgba(255,45,45,0.6)]'
              : 'left-0.5'
            }
          `}
            style={!isAIPage ? { backgroundColor: 'var(--text-muted)' } : undefined}
          />
        </div>
      </button>
    </div>
  );
};

export default AIModeToggle;
