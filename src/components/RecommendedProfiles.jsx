import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, Sparkles } from 'lucide-react';
import { useAuth } from '../backend/auth/AuthContext';
import { getAllProfiles } from '../backend/services/profileService';
import { calculateMatchScore, getMatchLabel } from '../utils/matchScore';
import MatchBadge from './MatchBadge';

/* ── Animated ring gauge for match % ───────────────────────── */
const MatchRing = ({ score, size = 44 }) => {
  const r = (size - 6) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg className="-rotate-90" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--border-secondary)"
          strokeWidth="3"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center text-[10px] font-medium tabular-nums"
        style={{ color: 'var(--accent)' }}
      >
        {score}
      </span>
    </div>
  );
};


const RecommendedProfiles = ({ limit = 5, compact = false }) => {
  const navigate = useNavigate();
  const { user, profile: currentUser } = useAuth();
  const [allProfiles, setAllProfiles] = useState([]);

  useEffect(() => {
    const fetchProfiles = async () => {
      const profiles = await getAllProfiles(user?.id);
      setAllProfiles(profiles);
    };
    fetchProfiles();
  }, [user]);

  const ranked = useMemo(() => {
    if (!currentUser || allProfiles.length === 0) return [];

    return allProfiles
      .map((u) => ({ ...u, score: calculateMatchScore(currentUser, u) }))
      .filter((u) => u.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }, [currentUser, allProfiles, limit]);


  if (ranked.length === 0) {
    return (
      <section className={compact ? 'mt-8' : 'mt-10'}>
        <SectionHeader />
        <div className="rounded-xl p-8 text-center" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-primary)' }}>
          <Sparkles size={24} strokeWidth={1.75} className="mx-auto mb-3" style={{ color: 'var(--text-secondary)' }} />
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            No recommendations yet — add skills & interests to unlock
          </p>
          <p className="text-xs mt-1.5" style={{ color: 'var(--text-secondary)' }}>
            The more you fill your profile, the smarter your matches get
          </p>
        </div>
      </section>
    );
  }


  return (
    <section className={compact ? 'mt-8' : 'mt-10'}>
      <SectionHeader />

      <div className="grid gap-2">
        {ranked.map((user, i) => {
          return (
            <div
              key={user.id}
              onClick={() => navigate(`/dashboard/profile/${user.id}`)}
              className="group relative rounded-xl transition-all duration-200 cursor-pointer"
              style={{
                backgroundColor: 'var(--card-bg)',
                border: '1px solid var(--border-primary)',
                boxShadow: 'var(--shadow-card)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-hover)';
                e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)';
                e.currentTarget.style.boxShadow = 'var(--shadow-card-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-primary)';
                e.currentTarget.style.backgroundColor = 'var(--card-bg)';
                e.currentTarget.style.boxShadow = 'var(--shadow-card)';
              }}
            >
              <div className="flex items-center gap-4 px-5 py-4">
                <span className="shrink-0 w-5 text-center text-[11px] font-medium tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>

                <div
                  className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--bg-surface-active)',
                    border: '1px solid var(--border-primary)',
                  }}
                >
                  <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {user.name ? user.name.charAt(0) : '?'}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold tracking-wide truncate leading-tight" style={{ color: 'var(--text-primary)' }}>
                    {user.name}
                  </h4>
                  <p className="text-[11px] truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {user.role}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <MatchBadge score={user.score} />
                  <MatchRing score={user.score} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};


const SectionHeader = () => (
  <div className="flex items-center gap-3 mb-5">
    <Star size={18} strokeWidth={1.75} style={{ color: 'var(--accent)' }} />
    <div>
      <h3 className="text-base tracking-wide leading-tight" style={{ color: 'var(--text-primary)', fontWeight: 650 }}>
        Recommended for You
      </h3>
    </div>
    <div className="flex-1 h-px ml-2" style={{ backgroundColor: 'var(--border-primary)' }} />
  </div>
);

export default RecommendedProfiles;
