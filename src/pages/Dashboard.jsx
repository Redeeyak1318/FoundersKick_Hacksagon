import React, { useEffect, useState } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('userProfile');
    if (!stored) {
      navigate('/setup-profile', { replace: true });
      return;
    }
    try {
      setProfile(JSON.parse(stored));
    } catch {
      navigate('/setup-profile', { replace: true });
    }
  }, [navigate]);

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-[#050505] relative overflow-hidden">

      <div className="fixed inset-0 dot-pattern opacity-20 pointer-events-none z-0" />
      <div className="scanline" />

      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/60 backdrop-blur-md px-6 py-4 md:px-12 flex justify-between items-center">
        <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate('/dashboard')}>
          <div className="w-8 h-8 border border-red-600 flex items-center justify-center">
            <div className="w-4 h-4 bg-red-600" />
          </div>
          <span className="font-bebas text-2xl tracking-widest text-white">FOUNDERSKICK</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="font-mono text-[9px] tracking-tighter opacity-40 uppercase">Dashboard</span>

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
            onClick={() => {
              localStorage.removeItem('userProfile');
              navigate('/');
            }}
            className="font-mono text-[10px] px-4 py-2 border border-white/10 hover:border-red-600/60 hover:text-red-400 transition-all uppercase tracking-widest"
          >
            Logout
          </button>
        </div>
      </nav>


      <div className="relative z-10 pt-20">
        <Outlet context={{ profile }} />
      </div>
    </div>
  );
};

export default Dashboard;
