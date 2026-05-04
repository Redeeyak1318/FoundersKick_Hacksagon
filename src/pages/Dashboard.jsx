import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { Home, Search as SearchIcon, Package, Globe, Users, MessageSquare, Rocket, LogOut, Menu } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import ThemeToggle from '../components/ThemeToggle';
import AIModeToggle from '../components/AIModeToggle';
import { useAuth } from '../backend/auth/AuthContext';

const SIDEBAR_LINKS = [
  { label: 'Dashboard', path: '/dashboard', icon: Home, exact: true },
  { label: 'Explore Startups', path: '/dashboard/explore', icon: SearchIcon },
  { label: 'My Startups', path: '/dashboard/my-startups', icon: Package },
  { label: 'Explore Network', path: '/dashboard/explore-network', icon: Globe },
  { label: 'My Network', path: '/dashboard/my-network', icon: Users },
  { label: 'Messages', path: '/dashboard/messages', icon: MessageSquare },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const aiMode = location.pathname === '/dashboard/ai';

  useEffect(() => {
    if (profile) {
      window.__AUTH_PROFILE = profile;
    }
  }, [profile]);

  if (!profile) return null;

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: 'var(--bg-primary)' }}>

      {/* ── Top nav ─── */}
      <nav
        className="fixed top-0 w-full z-50 px-6 py-3 md:px-10 flex justify-between items-center backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg-nav)',
          borderBottom: '1px solid var(--border-primary)',
          boxShadow: 'var(--shadow-button)',
        }}
      >
        <div className="flex items-center gap-4">
          <button
            className="md:hidden transition-colors mr-2 cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu size={18} strokeWidth={1.5} />
          </button>
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/dashboard')}>
            <img
              src="/logo.svg"
              alt="FoundersKick Logo"
              className="w-8 h-8 object-contain flex-shrink-0"
            />
            <span className="text-sm font-semibold tracking-wide" style={{ color: 'var(--text-primary)' }}>FoundersKick</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <SearchBar />
          <ThemeToggle />

          <button
            onClick={() => navigate('/dashboard/launch')}
            className="hidden sm:flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-lg transition-all duration-200"
            style={{
              border: '1px solid var(--border-accent-subtle)',
              color: 'var(--accent)',
              backgroundColor: 'rgba(var(--accent-rgb), 0.06)',
              boxShadow: 'var(--shadow-button)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-active)';
              e.currentTarget.style.backgroundColor = 'rgba(var(--accent-rgb), 0.12)';
              e.currentTarget.style.boxShadow = 'var(--shadow-accent-glow)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-accent-subtle)';
              e.currentTarget.style.backgroundColor = 'rgba(var(--accent-rgb), 0.06)';
              e.currentTarget.style.boxShadow = 'var(--shadow-button)';
            }}
          >
            <Rocket size={14} strokeWidth={2} />
            <span>Launch</span>
          </button>

          <button
            onClick={() => navigate('/dashboard/profile')}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer"
            style={{
              backgroundColor: 'rgba(var(--accent-rgb), 0.08)',
              border: '1px solid var(--border-accent-subtle)',
              boxShadow: 'var(--shadow-button)',
            }}
            title="View Profile"
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-active)';
              e.currentTarget.style.boxShadow = 'var(--shadow-accent-glow)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-accent-subtle)';
              e.currentTarget.style.boxShadow = 'var(--shadow-button)';
            }}
          >
            <span className="text-xs font-bold" style={{ color: 'var(--accent)' }}>
              {(profile.username || profile.name || 'U').charAt(0).toUpperCase()}
            </span>
          </button>

          <button
            onClick={async () => {
              await signOut();
              navigate('/', { replace: true });
            }}
            className="text-xs px-3 py-2 rounded-lg transition-all duration-200"
            style={{
              border: '1px solid var(--border-primary)',
              color: 'var(--text-muted)',
              boxShadow: 'var(--shadow-button)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-hover)';
              e.currentTarget.style.color = 'var(--text-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-primary)';
              e.currentTarget.style.color = 'var(--text-muted)';
            }}
          >
            <LogOut size={14} strokeWidth={2} />
          </button>
        </div>
      </nav>

      {/* ── Mobile overlay ─── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 md:hidden"
          style={{ backgroundColor: 'var(--bg-overlay)' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ─── */}
      {!aiMode && (
        <aside
          className={`
            fixed top-[57px] left-0 bottom-0 w-52 z-40
            flex flex-col py-6 px-3 gap-1
            transition-transform duration-300
            md:translate-x-0
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          `}
          style={{
            backgroundColor: 'var(--bg-primary)',
            borderRight: '1px solid var(--border-secondary)',
          }}
        >
          <p className="text-[10px] tracking-widest uppercase mb-3 px-3 font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Navigation
          </p>

          {SIDEBAR_LINKS.map((link) => {
            const isActive = location.pathname === link.path;
            const Icon = link.icon;
            return (
              <button
                key={link.path}
                onClick={() => { navigate(link.path); setSidebarOpen(false); }}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] tracking-wide
                  transition-all duration-150 cursor-pointer text-left w-full
                  ${isActive
                    ? ''
                    : 'hover:bg-[var(--bg-surface-hover)]'
                  }
                `}
                style={{
                  backgroundColor: isActive ? 'var(--bg-surface)' : undefined,
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                  fontWeight: isActive ? 600 : 400,
                }}
                onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.color = 'var(--text-primary)'; }}
                onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.color = 'var(--text-secondary)'; }}
              >
                <Icon size={16} strokeWidth={1.75} />
                <span>{link.label}</span>
              </button>
            );
          })}

          <div className="mt-auto">
            <div className="h-px mb-3" style={{ backgroundColor: 'var(--border-secondary)' }} />
            <AIModeToggle />
          </div>
        </aside>
      )}

      {/* ── Main content ─── */}
      <div className={`relative z-10 pt-[57px] ${aiMode ? '' : 'md:pl-52'}`}>
        <Outlet context={{ profile }} />
      </div>
    </div>
  );
};

export default Dashboard;
