import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { Briefcase, Users, Rocket } from 'lucide-react';
import RecommendedProfiles from '../components/RecommendedProfiles';

const QUICK_STATS = [
  { label: 'Projects', value: '—', icon: Briefcase },
  { label: 'Connections', value: '—', icon: Users },
  { label: 'Launches', value: '—', icon: Rocket },
];

const DashboardHome = () => {
  const { profile } = useOutletContext();

  return (
    <div className="max-w-3xl mx-auto px-6 pt-10 pb-20">

      {/* Greeting */}
      <div className="mb-10">
        <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
          Welcome back
        </p>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>
          {profile?.name ? profile.name.split(' ')[0] : 'Dashboard'}
        </h1>
        <p className="text-sm mt-2 max-w-md leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Your startup command center — build, connect, and launch from one place.
        </p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {QUICK_STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-3 py-6 px-4 rounded-xl"
              style={{
                backgroundColor: 'var(--card-bg)',
                border: '1px solid var(--border-primary)',
              }}
            >
              <Icon size={20} strokeWidth={1.75} style={{ color: 'var(--text-secondary)' }} />
              <span className="text-xl font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>{stat.value}</span>
              <span className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {stat.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Recommended profiles */}
      <RecommendedProfiles limit={5} />
    </div>
  );
};

export default DashboardHome;
