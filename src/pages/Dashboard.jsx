import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import ThemeToggle from '../components/ThemeToggle';
import AIModeToggle from '../components/AIModeToggle';
import { useAuth } from '../backend/auth/AuthContext';

const SIDEBAR_LINKS = [
  { label: 'Dashboard', path: '/dashboard', icon: '🏠', exact: true },
  { label: 'Explore Startups', path: '/dashboard/explore', icon: '🔍' },
  { label: 'My Startups', path: '/dashboard/my-startups', icon: '📦' },
  { label: 'Explore Network', path: '/dashboard/explore-network', icon: '🌐' },
  { label: 'My Network', path: '/dashboard/my-network', icon: '🤝' },
  { label: 'Messages', path: '/dashboard/messages', icon: '💬' },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [aiMode, setAiMode] = useState(() => localStorage.getItem('aiMode') === 'true');

  useEffect(() => {
    if (profile) {
      window.__AUTH_PROFILE = profile;
    }
  }, [profile]);

  useEffect(() => {
    const interval = setInterval(() => {
      const current = localStorage.getItem('aiMode') === 'true';
      setAiMode(current);
    }, 500);
    return () => clearInterval(interval);
  }, []);

  if (!profile) return null;

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ backgroundColor: 'var(--bg-primary)' }}>

      <div className="fixed inset-0 dot-pattern opacity-20 pointer-events-none z-0" />
      <div className="scanline" />


      <nav
        className="fixed top-0 w-full z-50 px-6 py-4 md:px-12 flex justify-between items-center backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg-nav)',
          borderBottom: '1px solid var(--border-secondary)',
        }}
      >
        <div className="flex items-center gap-4">
          <button
            className="md:hidden font-mono hover:opacity-80 transition-colors mr-2 cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate('/dashboard')}>
            <div className="w-8 h-8 border border-red-600 flex items-center justify-center">
              <div className="w-4 h-4 bg-red-600" />
            </div>
            <span className="font-bebas text-2xl tracking-widest" style={{ color: 'var(--text-primary)' }}>FOUNDERSKICK</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="font-mono text-[9px] tracking-tighter uppercase hidden sm:inline" style={{ color: 'var(--text-ghost)' }}>Dashboard</span>

          {aiMode && (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-red-600/30 bg-red-600/[0.07] font-mono text-[9px] tracking-wider uppercase text-red-400/80 animate-pulse shadow-[0_0_16px_rgba(255,45,45,0.1)]">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
              AI Mode Active
            </span>
          )}

          <SearchBar />

          <ThemeToggle />

          <button
            onClick={() => navigate('/dashboard/launch')}
            className="font-mono text-[10px] px-4 py-2 border border-red-600/30 text-red-400/80 hover:border-red-500 hover:text-red-300 hover:shadow-[0_0_16px_rgba(255,45,45,0.15)] transition-all uppercase tracking-widest rounded-full"
          >
            🚀 Launch
          </button>

          <button
            onClick={() => navigate('/dashboard/profile')}
            className="w-9 h-9 rounded-full border-2 border-red-600/50 bg-red-600/10 flex items-center justify-center ml-2 hover:border-red-500 hover:shadow-[0_0_16px_rgba(255,45,45,0.3)] transition-all duration-300 cursor-pointer group"
            title="View Profile"
          >
            <span className="font-bebas text-sm text-red-400 group-hover:text-red-300 transition-colors">
              {profile.name ? profile.name.charAt(0).toUpperCase() : 'U'}
            </span>
          </button>

          <button
            onClick={async () => {
              await signOut();
              navigate('/', { replace: true });
            }}
            className="font-mono text-[10px] px-4 py-2 border transition-all uppercase tracking-widest"
            style={{
              borderColor: 'var(--border-primary)',
              color: 'var(--text-muted)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(var(--accent-red-rgb), 0.6)';
              e.currentTarget.style.color = 'var(--accent-red)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-primary)';
              e.currentTarget.style.color = 'var(--text-muted)';
            }}
          >
            Logout
          </button>
        </div>
      </nav>


      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 md:hidden"
          style={{ backgroundColor: 'var(--bg-overlay)' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`
          fixed top-[73px] left-0 bottom-0 w-56 z-40
          backdrop-blur-lg
          flex flex-col py-8 px-4 gap-2
          transition-transform duration-300
          md:translate-x-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
        style={{
          backgroundColor: 'var(--bg-primary)',
          borderRight: '1px solid var(--border-secondary)',
        }}
      >
        <p className="font-mono text-[8px] tracking-[0.4em] uppercase mb-4 px-3" style={{ color: 'var(--text-ghost)' }}>
          Navigation
        </p>

        {SIDEBAR_LINKS.map((link) => {
          const isActive = link.exact
            ? location.pathname === link.path
            : location.pathname === link.path;
          return (
            <button
              key={link.path}
              onClick={() => { navigate(link.path); setSidebarOpen(false); }}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-xl font-mono text-[11px] tracking-wider uppercase
                transition-all duration-200 cursor-pointer text-left w-full
                ${isActive
                  ? 'bg-red-600/10 border border-red-600/30 text-red-400 shadow-[0_0_16px_rgba(255,45,45,0.08)]'
                  : 'border border-transparent hover:bg-[var(--bg-surface-hover)]'
                }
              `}
              style={!isActive ? { color: 'var(--text-muted)' } : undefined}
              onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.color = 'var(--text-tertiary)'; }}
              onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.color = 'var(--text-muted)'; }}
            >
              <span className="text-sm">{link.icon}</span>
              <span>{link.label}</span>
            </button>
          );
        })}

        <div className="mt-auto">
          <div className="h-px mb-4" style={{ backgroundColor: 'var(--border-secondary)' }} />
          <AIModeToggle />
        </div>
      </aside>


      <div className="relative z-10 pt-20 md:pl-56">
        <Outlet context={{ profile }} />
      </div>
    </div>
  );
};

export default Dashboard;
