import React from 'react';
import { useOutletContext } from 'react-router-dom';

const DashboardHome = () => {
  const { profile } = useOutletContext();

  return (
    <div className="max-w-3xl mx-auto px-6 pt-12 pb-20 animate-fade-in">
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">

        {/* Decorative accent */}
        <div className="w-16 h-16 border border-red-600/30 rounded-2xl flex items-center justify-center mb-8 glow-red">
          <div className="w-6 h-6 bg-red-600/60 rounded-lg" />
        </div>

        <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-3">
          Dashboard
        </p>
        <h1 className="font-bebas text-5xl md:text-7xl tracking-tight leading-none">
          WELCOME{profile?.name ? `, ${profile.name.split(' ')[0].toUpperCase()}` : ''}
        </h1>
        <p className="font-mono text-sm text-white/30 mt-4 max-w-md leading-relaxed">
          Your startup command center. <br />
          Build, connect, and launch — all from one place.
        </p>

        <div className="h-px w-48 bg-gradient-to-r from-transparent via-red-600/30 to-transparent mt-10" />

        {/* Quick stats placeholder */}
        <div className="grid grid-cols-3 gap-8 mt-12">
          {[
            { label: 'Projects', value: '—' },
            { label: 'Connections', value: '—' },
            { label: 'Launches', value: '—' },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col items-center gap-1">
              <span className="font-bebas text-3xl text-white/20">{stat.value}</span>
              <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/30">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        <p className="font-mono text-[10px] text-white/15 mt-16 tracking-widest uppercase">
          More features coming soon
        </p>
      </div>
    </div>
  );
};

export default DashboardHome;
