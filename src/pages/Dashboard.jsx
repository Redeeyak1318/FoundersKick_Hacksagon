import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import AIModeToggle from '../components/AIModeToggle';
import { fetchCurrentUserProfile } from '../backend/services/profileService';
import { supabase } from '../lib/supabase';

const SIDEBAR_LINKS = [
  { label: 'Explore Startups', path: '/dashboard/explore', icon: '🔍' },
  { label: 'My Startups', path: '/dashboard/my-startups', icon: '📦' },
  { label: 'Explore Network', path: '/dashboard/explore-network', icon: '🌐' },
  { label: 'My Network', path: '/dashboard/my-network', icon: '🤝' },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [aiMode, setAiMode] = useState(() => localStorage.getItem('aiMode') === 'true');

  useEffect(() => {
    fetchCurrentUserProfile().then(data => {
      if (!data) {
        navigate('/setup-profile', { replace: true });
      } else {
        setProfile(data);
      }
    });
  }, [navigate]);

  useEffect(() => {
    const interval = setInterval(() => {
      const current = localStorage.getItem('aiMode') === 'true';
      setAiMode(current);
    }, 500);
    return () => clearInterval(interval);
  }, []);

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-[#050505] relative overflow-hidden">

      <div className="fixed inset-0 dot-pattern opacity-20 pointer-events-none z-0" />
      <div className="scanline" />


      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/60 backdrop-blur-md px-6 py-4 md:px-12 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button
            className="md:hidden font-mono text-white/50 hover:text-white transition-colors mr-2 cursor-pointer"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate('/dashboard')}>
            <div className="w-8 h-8 border border-red-600 flex items-center justify-center">
              <div className="w-4 h-4 bg-red-600" />
            </div>
            <span className="font-bebas text-2xl tracking-widest text-white">FOUNDERSKICK</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="font-mono text-[9px] tracking-tighter opacity-40 uppercase hidden sm:inline">Dashboard</span>

          {aiMode && (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-red-600/30 bg-red-600/[0.07] font-mono text-[9px] tracking-wider uppercase text-red-400/80 animate-pulse shadow-[0_0_16px_rgba(255,45,45,0.1)]">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
              AI Mode Active
            </span>
          )}

          <SearchBar />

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
              if (supabase) await supabase.auth.signOut();
              localStorage.removeItem('userProfile');
              navigate('/');
            }}
            className="font-mono text-[10px] px-4 py-2 border border-white/10 hover:border-red-600/60 hover:text-red-400 transition-all uppercase tracking-widest"
          >
            Logout
          </button>
        </div>
      </nav>


      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`
          fixed top-[73px] left-0 bottom-0 w-56 z-40
          border-r border-white/5 bg-[#050505]/95 backdrop-blur-lg
          flex flex-col py-8 px-4 gap-2
          transition-transform duration-300
          md:translate-x-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <p className="font-mono text-[8px] tracking-[0.4em] uppercase text-white/20 mb-4 px-3">
          Navigation
        </p>

        {SIDEBAR_LINKS.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <button
              key={link.path}
              onClick={() => { navigate(link.path); setSidebarOpen(false); }}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-xl font-mono text-[11px] tracking-wider uppercase
                transition-all duration-200 cursor-pointer text-left w-full
                ${isActive
                  ? 'bg-red-600/10 border border-red-600/30 text-red-400 shadow-[0_0_16px_rgba(255,45,45,0.08)]'
                  : 'border border-transparent text-white/35 hover:text-white/60 hover:bg-white/[0.03]'
                }
              `}
            >
              <span className="text-sm">{link.icon}</span>
              <span>{link.label}</span>
            </button>
          );
        })}

        <div className="mt-auto">
          <div className="h-px bg-white/5 mb-4" />

          <AIModeToggle />

          <div className="h-px bg-white/5 my-4" />
          <button
            onClick={() => { navigate('/dashboard'); setSidebarOpen(false); }}
            className={`
              flex items-center gap-3 px-3 py-2.5 rounded-xl font-mono text-[11px] tracking-wider uppercase
              transition-all duration-200 cursor-pointer text-left w-full
              ${location.pathname === '/dashboard'
                ? 'text-red-400'
                : 'text-white/25 hover:text-white/50'
              }
            `}
          >
            <span className="text-sm">🏠</span>
            <span>Home</span>
          </button>
        </div>
      </aside>


      <div className="relative z-10 pt-20 md:pl-56">
        <Outlet context={{ profile }} />
      </div>
    </div>
  );
};

export default Dashboard;
