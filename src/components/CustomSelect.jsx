import React, { useState, useRef, useEffect } from 'react';

const CustomSelect = ({
  label,
  id,
  value,
  onChange,
  options,
  placeholder = 'Select...',
  required = false,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);


  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);


  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) {
      document.addEventListener('keydown', handleKey);
      return () => document.removeEventListener('keydown', handleKey);
    }
  }, [open]);

  const handleSelect = (opt) => {

    onChange({ target: { value: opt } });
    setOpen(false);
  };

  const displayValue = value || '';

  return (
    <div className="flex flex-col gap-2" ref={containerRef}>
      {label && (
        <label
          htmlFor={id}
          className="text-[11px] tracking-[0.15em] uppercase font-semibold"
          style={{ color: 'var(--text-secondary)' }}
        >
          {label}
          {required && <span className="ml-1" style={{ color: 'var(--accent)' }}>*</span>}
        </label>
      )}


      <button
        id={id}
        type="button"
        onClick={() => setOpen(!open)}
        className={`
          relative w-full text-left rounded-xl px-4 py-3
          font-mono text-sm transition-all duration-300 cursor-pointer
          ${open
            ? ''
            : ''
          }
        `}
        style={{
          backgroundColor: 'var(--bg-input)',
          border: `1px solid ${open ? 'var(--border-active)' : 'var(--border-primary)'}`,
          color: displayValue ? 'var(--text-primary)' : 'var(--text-placeholder)',
          boxShadow: open ? 'var(--shadow-accent-glow)' : 'var(--shadow-button)',
        }}
      >
        <span className="block truncate pr-6">
          {displayValue || placeholder}
        </span>


        <span className={`
          absolute right-4 top-1/2 -translate-y-1/2 transition-transform duration-200
          ${open ? 'rotate-180' : ''}
        `}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M3 4.5L6 7.5L9 4.5" stroke="var(--accent-red)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>


      {open && (
        <div
          className="relative z-50 w-full mt-1 rounded-xl max-h-60 overflow-y-auto custom-scroll animate-fade-in"
          style={{
            backgroundColor: 'var(--bg-dropdown)',
            border: '1px solid var(--border-primary)',
            boxShadow: 'var(--shadow-elevated)',
          }}
        >
          <div className="py-1">
            {options.map((opt) => {
              const isSelected = value === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelect(opt)}
                  className={`
                    w-full text-left px-4 py-2.5 font-mono text-[12px] tracking-wider
                    transition-all duration-150 cursor-pointer
                    ${isSelected
                      ? 'border-l-2'
                      : 'border-l-2 border-transparent'
                    }
                  `}
                  style={isSelected ? {
                    backgroundColor: 'rgba(var(--accent-rgb), 0.1)',
                    color: 'var(--accent)',
                    borderColor: 'var(--accent)',
                  } : {
                    color: 'var(--text-secondary)',
                  }}
                  onMouseEnter={(e) => { if (!isSelected) { e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)'; e.currentTarget.style.color = 'var(--text-primary)'; } }}
                  onMouseLeave={(e) => { if (!isSelected) { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; } }}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomSelect;
