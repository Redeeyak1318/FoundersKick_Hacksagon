import React from 'react';

const FormSelect = ({ label, id, value, onChange, options, placeholder, required = false }) => {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/40"
      >
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <select
        id={id}
        value={value}
        onChange={onChange}
        className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 font-mono text-sm text-white/90 focus:outline-none focus:border-red-600/50 focus:shadow-[0_0_16px_rgba(255,45,45,0.08)] transition-all duration-300 appearance-none cursor-pointer"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' viewBox='0 0 12 12'%3E%3Cpath stroke='%23ff2d2d' stroke-width='1.5' d='M3 4.5 6 7.5 9 4.5'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'right 1rem center',
        }}
      >
        {placeholder && (
          <option value="" disabled className="bg-[#0a0a0a] text-white/30">
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt} value={opt} className="bg-[#0a0a0a] text-white">
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
};

export default FormSelect;
