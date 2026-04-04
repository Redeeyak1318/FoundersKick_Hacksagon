import React from 'react';

const FormInput = ({ label, id, type = 'text', value, onChange, placeholder, required = false }) => {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="font-mono text-[9px] tracking-[0.3em] uppercase"
        style={{ color: 'var(--text-muted)' }}
      >
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-xl px-4 py-3 font-mono text-sm focus:outline-none focus:border-red-600/50 focus:shadow-[0_0_16px_rgba(255,45,45,0.08)] transition-all duration-300"
        style={{
          backgroundColor: 'var(--bg-input)',
          border: '1px solid var(--border-primary)',
          color: 'var(--text-secondary)',
        }}
      />
    </div>
  );
};

export default FormInput;
