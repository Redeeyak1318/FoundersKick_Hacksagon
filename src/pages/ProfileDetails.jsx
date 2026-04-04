import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Chip from '../components/Chip';
import MatchBadge from '../components/MatchBadge';
import { getCurrentUser, calculateMatchScore } from '../utils/matchScore';

const MOCK_USERS = [
  {
    id: 'user-1',
    name: 'Arjun Mehta',
    username: 'arjunm',
    bio: 'Building scalable web apps and exploring the intersection of AI and developer tooling.',
    role: 'Full-Stack Developer',
    country: 'India',
    state: 'Maharashtra',
    district: 'Mumbai',
    skills: ['React', 'Node.js', 'TypeScript', 'AWS'],
    hashtags: ['Building Startup', 'Open Source', 'AI/ML'],
  },
  {
    id: 'user-2',
    name: 'Priya Sharma',
    username: 'priyasharma',
    bio: 'Crafting delightful digital experiences. Design system nerd. Figma evangelist.',
    role: 'Product Designer',
    country: 'India',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    skills: ['Figma', 'UI/UX', 'Design Systems', 'Prototyping'],
    hashtags: ['Design Thinking', 'Product Design', 'UX Research'],
  },
  {
    id: 'user-3',
    name: 'Rahul Verma',
    username: 'rahulv',
    bio: 'Growth hacker with 5+ years in SaaS. Passionate about data-driven marketing.',
    role: 'Growth Marketer',
    country: 'India',
    state: 'Delhi',
    district: 'New Delhi',
    skills: ['SEO', 'Content Strategy', 'Analytics', 'Paid Ads'],
    hashtags: ['Growth Hacking', 'SaaS', 'Marketing'],
  },
  {
    id: 'user-4',
    name: 'Sneha Patel',
    username: 'snehap',
    bio: 'Backend engineer focused on distributed systems and cloud-native architecture.',
    role: 'Backend Engineer',
    country: 'India',
    state: 'Gujarat',
    district: 'Ahmedabad',
    skills: ['Python', 'Django', 'PostgreSQL', 'Docker'],
    hashtags: ['Backend', 'Cloud Native', 'DevOps'],
  },
  {
    id: 'user-5',
    name: 'Karan Singh',
    username: 'karans',
    bio: 'Serial entrepreneur. Building my third venture. Focused on EdTech and impact.',
    role: 'Co-Founder & CEO',
    country: 'India',
    state: 'Haryana',
    district: 'Gurugram',
    skills: ['Strategy', 'Fundraising', 'Leadership', 'Product'],
    hashtags: ['Founder Life', 'EdTech', 'Impact'],
  },
  {
    id: 'user-6',
    name: 'Ananya Gupta',
    username: 'ananyag',
    bio: 'Data scientist exploring NLP and generative AI. Kaggle expert.',
    role: 'Data Scientist',
    country: 'India',
    state: 'Telangana',
    district: 'Hyderabad',
    skills: ['ML', 'Python', 'TensorFlow', 'SQL'],
    hashtags: ['AI/ML', 'Data Science', 'NLP'],
  },
];

const InfoRow = ({ label, value }) => (
  <div className="flex flex-col gap-1">
    <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/30">{label}</span>
    <span className="font-mono text-sm text-white/80">{value || '—'}</span>
  </div>
);

const ProfileDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [connectSent, setConnectSent] = useState(false);
  const currentUser = useMemo(() => getCurrentUser(), []);

  useEffect(() => {

    const userProfile = JSON.parse(localStorage.getItem('userProfile') || 'null');


    if (id === 'me' || (userProfile && id === userProfile.id)) {
      setProfile(userProfile);
      setIsOwnProfile(true);
      return;
    }


    const found = MOCK_USERS.find((u) => u.id === id);
    if (found) {
      setProfile(found);
      setIsOwnProfile(false);
    } else {
      setProfile(null);
    }


    const sent = JSON.parse(localStorage.getItem('sentConnectionRequests') || '[]');
    if (sent.some((r) => r.userId === id)) {
      setConnectSent(true);
    }
  }, [id]);

  const handleConnect = () => {
    if (!profile || isOwnProfile || connectSent) return;

    const request = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      userId: profile.id,
      userName: profile.name,
      userRole: profile.role,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };


    const sent = JSON.parse(localStorage.getItem('sentConnectionRequests') || '[]');
    sent.push(request);
    localStorage.setItem('sentConnectionRequests', JSON.stringify(sent));


    const received = JSON.parse(localStorage.getItem('receivedConnectionRequests') || '[]');
    received.push(request);
    localStorage.setItem('receivedConnectionRequests', JSON.stringify(received));

    setConnectSent(true);
  };

  const matchScore = (!isOwnProfile && currentUser && profile)
    ? calculateMatchScore(currentUser, profile)
    : 0;

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto px-6 pt-12 pb-20 animate-fade-in">
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
          <p className="font-mono text-sm text-white/30 mb-4">Profile not found</p>
          <button
            onClick={() => navigate('/dashboard/explore-network')}
            className="font-mono text-[10px] px-6 py-2.5 border border-white/10 rounded-full text-white/40 hover:border-white/20 hover:text-white/60 transition-all uppercase tracking-widest cursor-pointer"
          >
            ← Back to Network
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 pt-8 pb-20 animate-fade-in">


      <button
        onClick={() => navigate(-1)}
        className="font-mono text-[10px] text-white/30 hover:text-white/60 transition-colors uppercase tracking-widest mb-8 cursor-pointer"
      >
        ← Back
      </button>


      <div className="mb-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-2">
              User Profile
            </p>
            <h1 className="font-bebas text-5xl md:text-7xl tracking-tight leading-none">
              {profile.name?.toUpperCase() || 'UNKNOWN'}
            </h1>
            <p className="font-mono text-sm text-red-400/80 tracking-wider mt-2">
              @{profile.username}
            </p>
          </div>


          {isOwnProfile && (
            <span className="shrink-0 font-mono text-[9px] tracking-widest uppercase text-red-500/50 border border-red-500/20 px-3 py-1.5 rounded-full mt-2">
              You
            </span>
          )}
        </div>
        <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-6" />
      </div>


      {matchScore > 0 && (
        <div className="mb-8">
          <MatchBadge score={matchScore} variant="banner" />
        </div>
      )}


      <div className="border border-white/10 rounded-2xl bg-white/[0.02] backdrop-blur-sm p-8 md:p-10 space-y-8">


        <div className="flex items-start gap-6">
          <div className="w-20 h-20 rounded-full border-2 border-red-600/40 bg-red-600/10 flex items-center justify-center shrink-0">
            <span className="font-bebas text-3xl text-red-500">
              {profile.name ? profile.name.charAt(0).toUpperCase() : '?'}
            </span>
          </div>
          <div className="flex-1">
            <h2 className="font-bebas text-3xl tracking-wide">{profile.name}</h2>
            {profile.bio && (
              <p className="font-mono text-xs text-white/40 mt-2 leading-relaxed max-w-md">
                {profile.bio}
              </p>
            )}
          </div>
        </div>

        <div className="h-px bg-white/5" />


        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <InfoRow label="Role" value={profile.role} />
          <InfoRow label="Country" value={profile.country} />
          <InfoRow label="State" value={profile.state} />
          <InfoRow label="District" value={profile.district} />
        </div>

        <div className="h-px bg-white/5" />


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


      <div className="flex items-center justify-between mt-6 px-2">
        <div />


        {isOwnProfile ? (
          <button
            onClick={() => navigate('/setup-profile')}
            className="font-mono text-[10px] px-8 py-3 border border-white/10 rounded-full hover:border-red-600/60 hover:text-red-400 transition-all uppercase tracking-widest cursor-pointer"
          >
            Edit Profile
          </button>
        ) : (
          connectSent ? (
            <span className="font-mono text-[10px] tracking-widest uppercase text-green-400/60 border border-green-500/20 px-4 py-2 rounded-full">
              ✓ Request Sent
            </span>
          ) : (
            <button
              onClick={handleConnect}
              className="font-mono text-[10px] px-6 py-2.5 border border-red-600/50 rounded-full text-red-400 hover:bg-red-600/10 hover:shadow-[0_0_20px_rgba(255,45,45,0.15)] transition-all uppercase tracking-widest cursor-pointer"
            >
              🤝 Connect
            </button>
          )
        )}
      </div>
    </div>
  );
};

export default ProfileDetails;
