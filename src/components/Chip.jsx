import React from 'react';

const Chip = ({ label, selected = false, onClick, removable = false, onRemove }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] tracking-wider uppercase border transition-all duration-200 cursor-pointer select-none"
      style={{
        backgroundColor: selected ? 'rgba(var(--accent-rgb), 0.12)' : 'var(--bg-surface)',
        borderColor: selected ? 'var(--accent)' : 'var(--border-primary)',
        color: selected ? 'var(--accent)' : 'var(--text-secondary)',
      }}
    >
      <span>{label}</span>
      {removable && (
        <span
          onClick={(e) => { e.stopPropagation(); onRemove?.(); }}
          className="ml-1 transition-colors text-sm leading-none"
          style={{ color: 'var(--text-muted)' }}
        >
          ×
        </span>
      )}
    </button>
  );
};

export default Chip;
