import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Chip from '../components/Chip';
import MatchBadge from '../components/MatchBadge';
import { getCurrentUser, calculateMatchScore } from '../utils/matchScore';

const INVITE_ROLES = ['Co-Founder', 'Developer', 'Designer', 'Marketing', 'Sales'];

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
  const [sendingConnect, setSendingConnect] = useState(false);
  const currentUser = useMemo(() => getCurrentUser(), []);

  // Invite modal state
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [myStartups, setMyStartups] = useState([]);
  const [selectedStartup, setSelectedStartup] = useState(null);
  const [inviteRole, setInviteRole] = useState('');
  const [customInviteRole, setCustomInviteRole] = useState('');
  const [customRoleInput, setCustomRoleInput] = useState('');
  const [inviteSent, setInviteSent] = useState(false);
  const [justInvited, setJustInvited] = useState(false);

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


    try {
      setMyStartups(JSON.parse(localStorage.getItem('myStartups') || '[]'));
    } catch {
      setMyStartups([]);
    }

    // Check if invite already sent to this user
    const sentStartup = JSON.parse(localStorage.getItem('sentStartupRequests') || '[]');
    if (sentStartup.some((r) => r.type === 'invite' && r.invitedUserId === id)) {
      setInviteSent(true);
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

    setSendingConnect(true);
    setTimeout(() => {
      setConnectSent(true);
      setSendingConnect(false);
    }, 600);
  };

  const handleInviteSubmit = () => {
    const role = inviteRole.trim();
    if (!role || !selectedStartup || !profile) return;

    // Check for duplicate invite
    const existingSent = JSON.parse(localStorage.getItem('sentStartupRequests') || '[]');
    if (existingSent.some((r) =>
      r.type === 'invite' &&
      r.invitedUserId === profile.id &&
      r.startupId === selectedStartup.id &&
      r.status === 'pending'
    )) {
      setInviteSent(true);
      setShowInviteModal(false);
      return;
    }

    const request = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      startupId: selectedStartup.id,
      startupName: selectedStartup.name,
      invitedUserId: profile.id,
      invitedUserName: profile.name,
      invitedUserRole: profile.role,
      role,
      type: 'invite',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };


    existingSent.push(request);
    localStorage.setItem('sentStartupRequests', JSON.stringify(existingSent));


    const existingReceived = JSON.parse(localStorage.getItem('receivedStartupRequests') || '[]');
    existingReceived.push(request);
    localStorage.setItem('receivedStartupRequests', JSON.stringify(existingReceived));

    setInviteSent(true);
    setJustInvited(true);
    setShowInviteModal(false);
    setSelectedStartup(null);
    setInviteRole('');
    setCustomInviteRole('');
    setCustomRoleInput('');
    setTimeout(() => setJustInvited(false), 1200);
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


      <div className="flex items-center justify-end gap-3 mt-6 px-2">

        {isOwnProfile ? (
          <button
            onClick={() => navigate('/setup-profile')}
            className="font-mono text-[10px] px-8 py-3 border border-white/10 rounded-full hover:border-red-600/60 hover:text-red-400 transition-all uppercase tracking-widest cursor-pointer"
          >
            Edit Profile
          </button>
        ) : (
          <>

            {sendingConnect ? (
              <span className="font-mono text-[10px] tracking-widest uppercase text-green-400/80 border border-green-500/40 bg-green-600/10 px-4 py-2 rounded-full animate-pulse shadow-[0_0_16px_rgba(34,197,94,0.15)]">
                ✓ Sending...
              </span>
            ) : connectSent ? (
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
            )}


            {myStartups.length > 0 && (
              inviteSent ? (
                <span
                  className={`font-mono text-[10px] tracking-widest uppercase px-4 py-2 rounded-full border transition-all duration-500 ${justInvited
                    ? 'text-green-400/90 border-green-500/40 bg-green-600/10 shadow-[0_0_20px_rgba(34,197,94,0.18)]'
                    : 'text-amber-400/70 border-amber-500/30 bg-amber-500/10'
                    }`}
                >
                  ✓ Invite Sent
                </span>
              ) : (
                <button
                  onClick={() => setShowInviteModal(true)}
                  className="font-mono text-[10px] px-6 py-2.5 border border-blue-500/40 rounded-full text-blue-400/80 hover:border-blue-400 hover:text-blue-300 hover:bg-blue-600/10 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] transition-all uppercase tracking-widest cursor-pointer"
                >
                  📩 Invite to Startup
                </button>
              )
            )}
          </>
        )}
      </div>



      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowInviteModal(false)}
          />
          <div className="relative z-10 w-full max-w-md border border-white/10 rounded-2xl bg-[#0a0a0a] p-8 space-y-6 animate-fade-in">

            <div>
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-blue-400/70 mb-1">
                Startup Invite
              </p>
              <h2 className="font-bebas text-3xl tracking-tight">
                INVITE {profile.name?.toUpperCase()}
              </h2>
            </div>

            <div className="h-px bg-white/5" />


            <div className="space-y-3">
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/40">
                Select Startup <span className="text-red-500 ml-1">*</span>
              </p>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
                {myStartups.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedStartup(s)}
                    className={`
                      w-full text-left px-4 py-3 rounded-xl border font-mono text-[11px] transition-all duration-200 cursor-pointer
                      ${selectedStartup?.id === s.id
                        ? 'border-blue-500/50 bg-blue-600/10 text-blue-300 shadow-[0_0_12px_rgba(59,130,246,0.1)]'
                        : 'border-white/8 bg-white/[0.02] text-white/50 hover:border-white/15 hover:text-white/70'
                      }
                    `}
                  >
                    <span className="font-bebas text-base tracking-wide block leading-tight">
                      {s.name}
                    </span>
                    <span className="text-[9px] text-white/25 tracking-wider mt-0.5 block">
                      {s.tagline || s.stage || 'Startup'}
                    </span>
                  </button>
                ))}
              </div>
            </div>


            <div className="space-y-3">
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/40">
                Select Role <span className="text-red-500 ml-1">*</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {INVITE_ROLES.map((r) => (
                  <Chip
                    key={r}
                    label={r}
                    selected={inviteRole === r && !customInviteRole}
                    onClick={() => { setInviteRole(r); setCustomInviteRole(''); }}
                  />
                ))}


                {customInviteRole && (
                  <Chip
                    label={customInviteRole}
                    selected
                    removable
                    onRemove={() => { setCustomInviteRole(''); setInviteRole(''); }}
                    onClick={() => { setCustomInviteRole(''); setInviteRole(''); }}
                  />
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customRoleInput}
                  onChange={(e) => setCustomRoleInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = customRoleInput.trim();
                      if (val) {
                        setCustomInviteRole(val);
                        setInviteRole(val);
                        setCustomRoleInput('');
                      }
                    }
                  }}
                  placeholder={customInviteRole ? 'Custom role added ✓' : 'Or type a custom role & press Enter...'}
                  disabled={!!customInviteRole}
                  className={`flex-1 bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2.5 font-mono text-[11px] text-white/90 placeholder:text-white/20 focus:outline-none focus:border-blue-500/50 transition-all duration-300 ${customInviteRole ? 'opacity-40 cursor-not-allowed' : ''}`}
                />
              </div>
            </div>


            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setShowInviteModal(false)}
                className="font-mono text-[10px] px-5 py-2.5 border border-white/10 rounded-full text-white/40 hover:border-white/20 hover:text-white/60 transition-all uppercase tracking-widest cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={!inviteRole.trim() || !selectedStartup}
                onClick={handleInviteSubmit}
                className={`font-mono text-[10px] px-6 py-2.5 rounded-full uppercase tracking-widest transition-all duration-300 cursor-pointer ${inviteRole.trim() && selectedStartup
                  ? 'border border-blue-500 bg-blue-600/10 text-blue-300 hover:bg-blue-600/20 hover:shadow-[0_0_24px_rgba(59,130,246,0.15)]'
                  : 'border border-white/10 text-white/20 cursor-not-allowed'
                  }`}
              >
                Send Invite
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileDetails;
