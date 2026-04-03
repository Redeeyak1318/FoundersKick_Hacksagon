import React from 'react';

const FormInput = ({ label, id, type = 'text', value, onChange, placeholder, required = false }) => {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/40"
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
        className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 font-mono text-sm text-white/90 placeholder:text-white/20 focus:outline-none focus:border-red-600/50 focus:shadow-[0_0_16px_rgba(255,45,45,0.08)] transition-all duration-300"
      />
    </div>
  );
};

export default FormInput;
