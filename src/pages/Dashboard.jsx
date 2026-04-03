import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Chip from '../components/Chip';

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

  const InfoRow = ({ label, value }) => (
    <div className="flex flex-col gap-1">
      <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/30">{label}</span>
      <span className="font-mono text-sm text-white/80">{value || '—'}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#050505] relative overflow-hidden">
      {/* background */}
      <div className="fixed inset-0 dot-pattern opacity-20 pointer-events-none z-0" />
      <div className="scanline" />

      {/* nav */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/60 backdrop-blur-md px-6 py-4 md:px-12 flex justify-between items-center">
        <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 border border-red-600 flex items-center justify-center">
            <div className="w-4 h-4 bg-red-600" />
          </div>
          <span className="font-bebas text-2xl tracking-widest text-white">FOUNDERSKICK</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="font-mono text-[9px] tracking-tighter opacity-40 uppercase">Dashboard</span>
          <button
            onClick={() => {
              localStorage.removeItem('userProfile');
              navigate('/');
            }}
            className="font-mono text-[10px] px-4 py-2 border border-white/10 hover:border-red-600/60 hover:text-red-400 transition-all uppercase tracking-widest ml-4"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* content */}
      <div className="relative z-10 max-w-3xl mx-auto px-6 pt-28 pb-20">
        {/* header */}
        <div className="mb-12">
          <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-2">Dashboard</p>
          <h1 className="font-bebas text-5xl md:text-7xl tracking-tight">
            PROFILE
          </h1>
          <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-4" />
        </div>

        {/* profile card */}
        <div className="border border-white/10 rounded-2xl bg-white/[0.02] backdrop-blur-sm p-8 md:p-10 space-y-8">
          {/* identity */}
          <div className="flex items-start gap-6">
            {/* avatar placeholder */}
            <div className="w-20 h-20 rounded-full border-2 border-red-600/40 bg-red-600/10 flex items-center justify-center shrink-0">
              <span className="font-bebas text-3xl text-red-500">
                {profile.name ? profile.name.charAt(0).toUpperCase() : '?'}
              </span>
            </div>
            <div>
              <h2 className="font-bebas text-3xl tracking-wide">{profile.name}</h2>
              <p className="font-mono text-xs text-red-400/80 tracking-wider">@{profile.username}</p>
              {profile.bio && (
                <p className="font-mono text-xs text-white/40 mt-2 leading-relaxed max-w-md">{profile.bio}</p>
              )}
            </div>
          </div>

          {/* divider */}
          <div className="h-px bg-white/5" />

          {/* details grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <InfoRow label="Role" value={profile.role} />
            <InfoRow label="Country" value={profile.country} />
            <InfoRow label="State" value={profile.state} />
            <InfoRow label="District" value={profile.district} />
          </div>

          {/* divider */}
          <div className="h-px bg-white/5" />

          {/* skills */}
          {profile.skills && profile.skills.length > 0 && (
            <div>
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/30 mb-3">Skills</p>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <Chip key={skill} label={skill} selected />
                ))}
              </div>
            </div>
          )}

          {/* hashtags */}
          {profile.hashtags && profile.hashtags.length > 0 && (
            <div>
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/30 mb-3">Hashtags</p>
              <div className="flex flex-wrap gap-2">
                {profile.hashtags.map((tag) => (
                  <Chip key={tag} label={`#${tag}`} selected />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* edit button */}
        <div className="flex justify-center mt-10">
          <button
            onClick={() => navigate('/setup-profile')}
            className="font-mono text-[10px] px-8 py-3 border border-white/10 rounded-full hover:border-red-600/60 hover:text-red-400 transition-all uppercase tracking-widest"
          >
            Edit Profile
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
