import React from 'react';
import { useNavigate } from 'react-router-dom';

const StartupLaunch = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-3xl mx-auto px-6 pt-12 pb-20 animate-fade-in">
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-3">
          Launch
        </p>
        <h1 className="font-bebas text-5xl md:text-7xl tracking-tight leading-none">
          STARTUP LAUNCH
        </h1>
        <p className="font-mono text-sm text-white/30 mt-4 max-w-md leading-relaxed">
          Form coming soon.
        </p>
      </div>
    </div>
  );
};

export default StartupLaunch;
