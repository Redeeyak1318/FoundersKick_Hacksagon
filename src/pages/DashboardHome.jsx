import React from 'react';
import { useOutletContext } from 'react-router-dom';
import RecommendedProfiles from '../components/RecommendedProfiles';

const DashboardHome = () => {
  const { profile } = useOutletContext();

  return (
    <div className="max-w-3xl mx-auto px-6 pt-12 pb-20 animate-fade-in">
      <div className="flex flex-col items-center justify-center text-center">

        <div className="w-16 h-16 border border-red-600/30 rounded-2xl flex items-center justify-center mb-8 glow-red">
          <div className="w-6 h-6 bg-red-600/60 rounded-lg" />
        </div>

        <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-3">
          Dashboard
        </p>
        <h1 className="font-bebas text-5xl md:text-7xl tracking-tight leading-none" style={{ color: 'var(--text-primary)' }}>
          WELCOME{profile?.name ? `, ${profile.name.split(' ')[0].toUpperCase()}` : ''}
        </h1>
        <p className="font-mono text-sm mt-4 max-w-md leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          Your startup command center. <br />
          Build, connect, and launch — all from one place.
        </p>

        <div className="h-px w-48 bg-gradient-to-r from-transparent via-red-600/30 to-transparent mt-10" />


        <div className="grid grid-cols-3 gap-8 mt-12">
          {[
            { label: 'Projects', value: '—' },
            { label: 'Connections', value: '—' },
            { label: 'Launches', value: '—' },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col items-center gap-1">
              <span className="font-bebas text-3xl" style={{ color: 'var(--text-ghost)' }}>{stat.value}</span>
              <span className="font-mono text-[9px] tracking-[0.3em] uppercase" style={{ color: 'var(--text-muted)' }}>
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>


      <RecommendedProfiles limit={5} />
    </div>
  );
};

export default DashboardHome;
