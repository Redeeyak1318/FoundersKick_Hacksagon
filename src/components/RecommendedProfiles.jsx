import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, calculateMatchScore, getMatchLabel } from '../utils/matchScore';

const MOCK_USERS = [
  {
    id: 'user-1',
    name: 'Arjun Mehta',
    username: '@arjunm',
    role: 'Full-Stack Developer',
    skills: ['React', 'Node.js', 'TypeScript', 'AWS'],
    hashtags: ['Building Startup', 'Open Source', 'AI/ML'],
  },
  {
    id: 'user-2',
    name: 'Priya Sharma',
    username: '@priyasharma',
    role: 'Product Designer',
    skills: ['Figma', 'UI/UX', 'Design Systems', 'Prototyping'],
    hashtags: ['Design Thinking', 'Product Design', 'UX Research'],
  },
  {
    id: 'user-3',
    name: 'Rahul Verma',
    username: '@rahulv',
    role: 'Growth Marketer',
    skills: ['SEO', 'Content Strategy', 'Analytics', 'Paid Ads'],
    hashtags: ['Growth Hacking', 'SaaS', 'Marketing'],
  },
  {
    id: 'user-4',
    name: 'Sneha Patel',
    username: '@snehap',
    role: 'Backend Engineer',
    skills: ['Python', 'Django', 'PostgreSQL', 'Docker'],
    hashtags: ['Backend', 'Cloud Native', 'DevOps'],
  },
  {
    id: 'user-5',
    name: 'Karan Singh',
    username: '@karans',
    role: 'Co-Founder & CEO',
    skills: ['Strategy', 'Fundraising', 'Leadership', 'Product'],
    hashtags: ['Founder Life', 'EdTech', 'Impact'],
  },
  {
    id: 'user-6',
    name: 'Ananya Gupta',
    username: '@ananyag',
    role: 'Data Scientist',
    skills: ['ML', 'Python', 'TensorFlow', 'SQL'],
    hashtags: ['AI/ML', 'Data Science', 'NLP'],
  },
];

/* ── Animated ring gauge for match % ───────────────────────── */
const MatchRing = ({ score, size = 44 }) => {
  const r = (size - 6) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (score / 100) * circumference;


  const stroke =
    score >= 70
      ? 'rgba(52,211,153,0.85)'
      : score >= 40
        ? 'rgba(251,191,36,0.85)'
        : 'rgba(220,38,38,0.65)';

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg className="-rotate-90" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.04)"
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
  const currentUser = useMemo(() => getCurrentUser(), []);

  const ranked = useMemo(() => {
    if (!currentUser) return [];

    return MOCK_USERS
      .map((u) => ({ ...u, score: calculateMatchScore(currentUser, u) }))
      .filter((u) => u.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }, [currentUser, limit]);


  if (ranked.length === 0) {
    return (
      <section className="mt-14">
        <SectionHeader />
        <div className="border border-white/[0.06] rounded-2xl bg-white/[0.015] p-10 text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-xl border border-white/10 bg-white/[0.03] flex items-center justify-center">
            <span className="text-xl opacity-30">🤖</span>
          </div>
          <p className="font-mono text-[11px] text-white/25 tracking-wider">
            No recommendations yet
          </p>
          <p className="font-mono text-[9px] text-white/15 mt-1.5 tracking-wider">
            Add hashtags to your profile to unlock AI-powered matches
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
              className="group relative border border-white/[0.06] rounded-2xl bg-white/[0.015] backdrop-blur-sm
                hover:border-white/12 hover:bg-white/[0.03] transition-all duration-300 cursor-pointer
                overflow-hidden"
              style={{ animationDelay: `${i * 80}ms` }}
            >

              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500
                bg-gradient-to-r from-transparent via-white/[0.02] to-transparent pointer-events-none" />

              <div className="relative flex items-center gap-4 px-5 py-4">

                <span className="shrink-0 w-5 text-center font-mono text-[9px] text-white/15 tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </span>


                <div className="shrink-0 w-9 h-9 rounded-full border border-red-600/30 bg-red-600/[0.06]
                  flex items-center justify-center group-hover:border-red-500/50 transition-colors">
                  <span className="font-bebas text-sm text-red-400/80 group-hover:text-red-300 transition-colors">
                    {user.name.charAt(0)}
                  </span>
                </div>


                <div className="flex-1 min-w-0">
                  <h4 className="font-bebas text-[17px] tracking-wide text-white/90 group-hover:text-red-400 transition-colors truncate leading-tight">
                    {user.name}
                  </h4>
                  <p className="font-mono text-[9px] text-white/30 truncate tracking-wider mt-0.5">
                    {user.role}
                  </p>
                </div>


                <div className="flex items-center gap-3 shrink-0">
                  {label && (
                    <span className="hidden sm:inline font-mono text-[8px] tracking-[0.25em] uppercase text-white/20">
                      {label}
                    </span>
                  )}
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
      <h3 className="font-bebas text-xl tracking-wide text-white/80 leading-tight mt-0.5">
        Recommended for You
      </h3>
    </div>


    <div className="flex-1 h-px bg-gradient-to-r from-red-600/20 to-transparent ml-2" />
  </div>
);

export default RecommendedProfiles;
