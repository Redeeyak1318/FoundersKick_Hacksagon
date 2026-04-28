import React from 'react';

const FormTextarea = ({ label, id, value, onChange, placeholder, required = false, rows = 4 }) => {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="text-[11px] tracking-[0.15em] uppercase font-semibold"
        style={{ color: 'var(--text-secondary)' }}
      >
        {label}
        {required && <span className="ml-1" style={{ color: 'var(--accent)' }}>*</span>}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none transition-all duration-200 resize-none custom-scroll"
        style={{
          backgroundColor: 'var(--bg-input)',
          border: '1px solid var(--border-primary)',
          color: 'var(--text-primary)',
          boxShadow: 'var(--shadow-button)',
        }}
        onFocus={(e) => {
          e.target.style.borderColor = 'var(--border-active)';
          e.target.style.boxShadow = 'var(--shadow-accent-glow)';
        }}
        onBlur={(e) => {
          e.target.style.borderColor = 'var(--border-primary)';
          e.target.style.boxShadow = 'var(--shadow-button)';
        }}
      />
    </div>
  );
};

export default FormTextarea;
