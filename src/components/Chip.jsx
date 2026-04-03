import React from 'react';

const Chip = ({ label, selected = false, onClick, removable = false, onRemove }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        relative inline-flex items-center gap-1.5 px-4 py-2 rounded-full
        font-mono text-[11px] tracking-wider uppercase
        border transition-all duration-200 cursor-pointer select-none
        ${selected
          ? 'bg-red-600/20 border-red-600 text-red-400 shadow-[0_0_12px_rgba(255,45,45,0.15)]'
          : 'bg-white/[0.03] border-white/10 text-white/50 hover:border-white/30 hover:text-white/70'
        }
      `}
    >
      <span>{label}</span>
      {removable && (
        <span
          onClick={(e) => { e.stopPropagation(); onRemove?.(); }}
          className="ml-1 text-white/40 hover:text-red-400 transition-colors text-sm leading-none"
        >
          ×
        </span>
      )}
    </button>
  );
};

export default Chip;
