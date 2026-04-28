import React from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { Edit3 } from 'lucide-react';
import Chip from '../components/Chip';

const Profile = () => {
  const { profile } = useOutletContext();
  const navigate = useNavigate();

  const InfoRow = ({ label, value }) => (
    <div className="flex flex-col gap-1">
      <span className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: 'var(--text-secondary)' }}>{label}</span>
      <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{value || '—'}</span>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-6 pt-8 pb-20">

      {/* Header */}
      <div className="mb-10">
        <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Dashboard</p>
        <h1 className="text-2xl tracking-tight" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>
          Profile
        </h1>
        <div className="h-px mt-4" style={{ backgroundColor: 'var(--border-primary)' }} />
      </div>

      {/* Profile card */}
      <div
        className="rounded-xl p-8 md:p-10 space-y-8"
        style={{
          backgroundColor: 'var(--card-bg)',
          border: '1px solid var(--border-primary)',
        }}
      >
        {/* Identity */}
        <div className="flex items-start gap-5">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--bg-surface-active)',
              border: '2px solid var(--border-primary)',
            }}
          >
            <span className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              {profile.name ? profile.name.charAt(0).toUpperCase() : '?'}
            </span>
          </div>
          <div>
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>{profile.name}</h2>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>@{profile.username}</p>
            {profile.bio && (
              <p className="text-sm mt-2 leading-relaxed max-w-md" style={{ color: 'var(--text-secondary)' }}>{profile.bio}</p>
            )}
          </div>
        </div>

        <div className="h-px" style={{ backgroundColor: 'var(--border-secondary)' }} />

        {/* Info grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          <InfoRow label="Role" value={profile.role} />
          <InfoRow label="State" value={profile.state} />
          <InfoRow label="District" value={profile.district} />
        </div>

        {profile.updated_at && (
          <>
            <div className="h-px" style={{ backgroundColor: 'var(--border-secondary)' }} />
            <div>
              <span className="text-[11px] uppercase tracking-wider font-medium" style={{ color: 'var(--text-muted)' }}>
                Last updated: {new Date(profile.updated_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>
          </>
        )}

        <div className="h-px" style={{ backgroundColor: 'var(--border-secondary)' }} />

        {/* Skills */}
        {profile.skills && profile.skills.length > 0 && (
          <div>
            <p className="text-[11px] uppercase tracking-wider mb-3 font-medium" style={{ color: 'var(--text-muted)' }}>Skills</p>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <Chip key={skill} label={skill} selected />
              ))}
            </div>
          </div>
        )}

        {/* Hashtags */}
        {profile.hashtags && profile.hashtags.length > 0 && (
          <div>
            <p className="text-[11px] uppercase tracking-wider mb-3 font-medium" style={{ color: 'var(--text-muted)' }}>Hashtags</p>
            <div className="flex flex-wrap gap-2">
              {profile.hashtags.map((tag) => (
                <Chip key={tag} label={`#${tag}`} selected />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Edit button */}
      <div className="flex justify-center mt-8">
        <button
          onClick={() => navigate('/dashboard/edit-profile')}
          className="flex items-center gap-2 text-sm px-6 py-2.5 rounded-lg border transition-all"
          style={{
            borderColor: 'var(--border-primary)',
            color: 'var(--text-secondary)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--border-hover)';
            e.currentTarget.style.color = 'var(--text-primary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--border-primary)';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
        >
          <Edit3 size={14} strokeWidth={1.5} />
          Edit Profile
        </button>
      </div>
    </div>
  );
};

export default Profile;
