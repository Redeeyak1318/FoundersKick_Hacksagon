import React from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import Chip from '../components/Chip';

const Profile = () => {
  const { profile } = useOutletContext();
  const navigate = useNavigate();

  const InfoRow = ({ label, value }) => (
    <div className="flex flex-col gap-1">
      <span className="font-mono text-[9px] tracking-[0.3em] uppercase" style={{ color: 'var(--text-muted)' }}>{label}</span>
      <span className="font-mono text-sm" style={{ color: 'var(--text-secondary)' }}>{value || '—'}</span>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-6 pt-8 pb-20 animate-fade-in">

      <div className="mb-12">
        <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-2">Dashboard</p>
        <h1 className="font-bebas text-5xl md:text-7xl tracking-tight" style={{ color: 'var(--text-primary)' }}>
          PROFILE
        </h1>
        <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-4" />
      </div>


      <div
        className="rounded-2xl backdrop-blur-sm p-8 md:p-10 space-y-8"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-primary)',
        }}
      >

        <div className="flex items-start gap-6">

          <div className="w-20 h-20 rounded-full border-2 border-red-600/40 bg-red-600/10 flex items-center justify-center shrink-0">
            <span className="font-bebas text-3xl text-red-500">
              {profile.name ? profile.name.charAt(0).toUpperCase() : '?'}
            </span>
          </div>
          <div>
            <h2 className="font-bebas text-3xl tracking-wide" style={{ color: 'var(--text-primary)' }}>{profile.name}</h2>
            <p className="font-mono text-xs text-red-400/80 tracking-wider">@{profile.username}</p>
            {profile.bio && (
              <p className="font-mono text-xs mt-2 leading-relaxed max-w-md" style={{ color: 'var(--text-muted)' }}>{profile.bio}</p>
            )}
          </div>
        </div>

        <div className="h-px" style={{ backgroundColor: 'var(--border-secondary)' }} />

        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          <InfoRow label="Role" value={profile.role} />
          <InfoRow label="State" value={profile.state} />
          <InfoRow label="District" value={profile.district} />
        </div>

        {profile.updated_at && (
          <>
            <div className="h-px" style={{ backgroundColor: 'var(--border-secondary)' }} />
            <div>
              <span className="font-mono text-[9px] tracking-[0.3em] uppercase" style={{ color: 'var(--text-ghost)' }}>
                Last updated: {new Date(profile.updated_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>
          </>
        )}

        <div className="h-px" style={{ backgroundColor: 'var(--border-secondary)' }} />

        {profile.skills && profile.skills.length > 0 && (
          <div>
            <p className="font-mono text-[9px] tracking-[0.3em] uppercase mb-3" style={{ color: 'var(--text-muted)' }}>Skills</p>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <Chip key={skill} label={skill} selected />
              ))}
            </div>
          </div>
        )}

        {profile.hashtags && profile.hashtags.length > 0 && (
          <div>
            <p className="font-mono text-[9px] tracking-[0.3em] uppercase mb-3" style={{ color: 'var(--text-muted)' }}>Hashtags</p>
            <div className="flex flex-wrap gap-2">
              {profile.hashtags.map((tag) => (
                <Chip key={tag} label={`#${tag}`} selected />
              ))}
            </div>
          </div>
        )}
      </div>


      <div className="flex justify-center mt-10">
        <button
          onClick={() => navigate('/dashboard/edit-profile')}
          className="font-mono text-[10px] px-8 py-3 border rounded-full transition-all uppercase tracking-widest"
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
          Edit Profile
        </button>
      </div>
    </div>
  );
};

export default Profile;
