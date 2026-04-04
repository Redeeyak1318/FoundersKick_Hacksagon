import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../backend/auth/AuthContext';
import { getAllProfiles } from '../backend/services/profileService';
import { calculateMatchScore, getMatchLabel } from '../utils/matchScore';
import MatchBadge from './MatchBadge';

/* ── Animated ring gauge for match % ───────────────────────── */
const MatchRing = ({ score, size = 44 }) => {
  const r = (size - 6) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (score / 100) * circumference;

  const stroke = 'rgba(220,38,38,0.65)';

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
          stroke={stroke}
          strokeWidth="3"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center font-mono text-[10px] font-bold"
        style={{ color: stroke }}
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
      <section className="mt-14">
        <SectionHeader />
        <div className="rounded-2xl p-10 text-center" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-secondary)' }}>
          <div className="w-12 h-12 mx-auto mb-4 rounded-xl flex items-center justify-center" style={{ border: '1px solid var(--border-primary)', backgroundColor: 'var(--bg-surface)' }}>
            <span className="text-xl opacity-30">🤖</span>
          </div>
          <p className="font-mono text-[11px] tracking-wider" style={{ color: 'var(--text-faint)' }}>
            No recommendations yet — add skills & interests to unlock 🤖
          </p>
          <p className="font-mono text-[9px] mt-1.5 tracking-wider" style={{ color: 'var(--text-ghost)' }}>
            The more you fill your profile, the smarter your matches get
          </p>
        </div>
      </section>
    );
  }


  return (
    <section className={compact ? 'mt-8' : 'mt-14'}>
      <SectionHeader />

      <div className="grid gap-3">
        {ranked.map((user, i) => {
          const label = getMatchLabel(user.score);
          return (
            <div
              key={user.id}
              onClick={() => navigate(`/dashboard/profile/${user.id}`)}
              className="group relative rounded-2xl backdrop-blur-sm
                transition-all duration-300 cursor-pointer
                overflow-hidden"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-secondary)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-hover)';
                e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-secondary)';
                e.currentTarget.style.backgroundColor = 'var(--bg-surface)';
              }}
            >

              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500
                pointer-events-none"
                style={{ background: 'linear-gradient(to right, transparent, var(--bg-surface-hover), transparent)' }}
              />

              <div className="relative flex items-center gap-4 px-5 py-4">

                <span className="shrink-0 w-5 text-center font-mono text-[9px] tabular-nums" style={{ color: 'var(--text-ghost)' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>

                <div className="shrink-0 w-9 h-9 rounded-full border border-red-600/30 bg-red-600/[0.06]
                  flex items-center justify-center group-hover:border-red-500/50 transition-colors">
                  <span className="font-bebas text-sm text-red-400/80 group-hover:text-red-300 transition-colors">
                    {user.name ? user.name.charAt(0) : '?'}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="font-bebas text-[17px] tracking-wide group-hover:text-red-400 transition-colors truncate leading-tight" style={{ color: 'var(--text-secondary)' }}>
                    {user.name}
                  </h4>
                  <p className="font-mono text-[9px] truncate tracking-wider mt-0.5" style={{ color: 'var(--text-muted)' }}>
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

    <div className="w-7 h-7 rounded-lg border border-red-600/25 bg-red-600/[0.06] flex items-center justify-center">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-red-500">
        <path
          d="M12 2L14.09 8.26L20 9.27L15.55 13.14L16.91 19.02L12 16L7.09 19.02L8.45 13.14L4 9.27L9.91 8.26L12 2Z"
          fill="currentColor"
          fillOpacity="0.6"
        />
      </svg>
    </div>

    <div>
      <p className="font-mono text-[9px] tracking-[0.35em] uppercase text-red-500/60 leading-none">
        AI-Powered
      </p>
      <h3 className="font-bebas text-xl tracking-wide leading-tight mt-0.5" style={{ color: 'var(--text-secondary)' }}>
        Recommended for You
      </h3>
    </div>

    <div className="flex-1 h-px bg-gradient-to-r from-red-600/20 to-transparent ml-2" />
  </div>
);

export default RecommendedProfiles;
