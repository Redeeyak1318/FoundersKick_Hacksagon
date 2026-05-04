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
        <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
          Welcome back
        </p>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
          <span
            style={{
              color: 'var(--accent)',
              opacity: 0.9,
            }}
          >
            @{profile?.username || 'User'}
          </span>
        </h1>
        <p className="text-sm mt-2 max-w-md leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Your startup command center — build, connect, and launch from one place.
        </p>
        <div className="h-px mt-6" style={{ backgroundColor: 'var(--border-primary)' }} />
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {QUICK_STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-3 py-6 px-4 rounded-xl transition-all duration-200"
              style={{
                backgroundColor: 'var(--card-bg)',
                border: '1px solid var(--border-primary)',
                boxShadow: 'var(--shadow-card)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = 'var(--shadow-card-hover)';
                e.currentTarget.style.borderColor = 'var(--border-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'var(--shadow-card)';
                e.currentTarget.style.borderColor = 'var(--border-primary)';
              }}
            >
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: 'rgba(var(--accent-rgb), 0.08)' }}
              >
                <Icon size={18} strokeWidth={1.75} style={{ color: 'var(--accent)' }} />
              </div>
              <span className="text-xl font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>{stat.value}</span>
              <span className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: 'var(--text-muted)' }}>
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
