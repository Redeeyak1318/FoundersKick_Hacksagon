import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Chip from '../components/Chip';
import CustomSelect from '../components/CustomSelect';
import { useAuth } from '../backend/auth/AuthContext';
import { updateProfile, upsertProfile } from '../backend/services/profileService';



const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
  'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

const ROLES = [
  'Founder', 'Co-Founder', 'Developer', 'Designer', 'Marketer',
  'Product Manager', 'Business Analyst', 'Sales Lead', 'Content Strategist', 'Other',
];

const SKILL_OPTIONS = [
  'Frontend', 'Backend', 'Full Stack', 'UI/UX', 'Marketing', 'Sales',
  'Product Management', 'Content Writing', 'Business Development', 'Research & Strategy',
];

const HASHTAG_GROUPS = [
  {
    title: 'Founder Intent',
    tags: [
      'Looking for Co-Founder', 'Open to Collaborate', 'Building Startup',
      'Exploring Ideas', 'Seeking Team', 'Ready to Join',
      'Execution Focused', 'Vision Driven', 'Long-Term Builder', 'Mission Driven',
    ],
  },
  {
    title: 'Domain / Industry',
    tags: [
      'EdTech', 'HealthTech', 'AgriTech', 'FinTech', 'CleanTech',
      'E-commerce', 'SaaS', 'AI/ML', 'Social Impact', 'Local Business',
    ],
  },
  {
    title: 'Work Style / Approach',
    tags: [
      'Problem Solver', 'Experimenting', 'Fast Execution',
      'Research Oriented', 'User Focused', 'Data Driven',
      'Creative Thinking', 'Analytical Thinking',
      'Independent Worker', 'Team Player',
    ],
  },
];


const ProfileSetup = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // basic info
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');

  // address
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');

  // role
  const [role, setRole] = useState('');

  // skills
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [customSkill, setCustomSkill] = useState('');

  // hashtags
  const [selectedHashtags, setSelectedHashtags] = useState([]);
  
  // UI states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { user, profile, refreshProfile } = useAuth();

  // Load existing profile if it exists (for editing)
  useEffect(() => {
    if (profile) {
      setName(profile.name || '');
      setUsername(profile.username || '');
      setBio(profile.bio || '');
      setState(profile.state || '');
      setDistrict(profile.district || '');
      setRole(profile.role || '');
      setSelectedSkills(profile.skills || []);
      setSelectedHashtags(profile.hashtags || []);
    }
  }, [profile]);
  const toggleSkill = (skill) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const addCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (trimmed && !selectedSkills.includes(trimmed)) {
      setSelectedSkills((prev) => [...prev, trimmed]);
    }
    setCustomSkill('');
  };

  const toggleHashtag = (tag) => {
    setSelectedHashtags((prev) => {
      if (prev.includes(tag)) return prev.filter((t) => t !== tag);
      if (prev.length >= 5) return prev;
      return [...prev, tag];
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsSubmitting(true);

    const profileData = {
      name,
      username,
      bio,
      state,
      district,
      role,
      skills: selectedSkills,
      hashtags: selectedHashtags,
    };

    try {
      if (!user) {
        // Fallback for unauthenticated guest
        localStorage.setItem('userProfile', JSON.stringify(profileData));
        navigate('/dashboard');
        return;
      }

      // If user has a profile, strictly UPDATE. If not, UPSERT (initial setup).
      let result;
      if (profile) {
        result = await updateProfile(profileData);
      } else {
        result = await upsertProfile(user.id, profileData);
      }

      const { data: savedProfile, error } = result;

      if (error) {
        setErrorMsg('Failed to update profile: ' + error.message);
      } else if (savedProfile) {
        setSuccessMsg('Profile updated successfully!');
        await refreshProfile(); // MUST update local UI state after successful DB update
        setTimeout(() => navigate('/dashboard', { replace: true }), 1000);
      }
    } catch (err) {
      setErrorMsg('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };


  const inputClass =
    'w-full bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-lg px-4 py-3 font-mono text-sm text-[var(--text-primary)] placeholder-[var(--text-faint)] focus:outline-none focus:border-red-600/60 focus:ring-1 focus:ring-red-600/30 transition-all';

  const labelClass = 'block font-mono text-[10px] tracking-[0.25em] uppercase text-[var(--text-muted)] mb-2';

  const sectionTitle = (text, sub) => (
    <div className="mb-6">
      <h3 className="font-bebas text-2xl tracking-wide text-[var(--text-secondary)]">{text}</h3>
      {sub && <p className="font-mono text-[10px] tracking-widest uppercase text-[var(--text-muted)] mt-1">{sub}</p>}
      <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-3" />
    </div>
  );


  return (
    <div className="min-h-screen relative overflow-hidden" style={{ backgroundColor: 'var(--bg-primary)' }}>

      <div className="fixed inset-0 dot-pattern opacity-20 pointer-events-none z-0" />
      <div className="scanline" />


      <nav className="fixed top-0 w-full z-50 border-b border-[var(--border-secondary)] bg-[var(--bg-nav)] backdrop-blur-md px-6 py-4 md:px-12 flex justify-between items-center">
        <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 border border-red-600 flex items-center justify-center">
            <div className="w-4 h-4 bg-red-600" />
          </div>
          <span className="font-bebas text-2xl tracking-widest" style={{ color: 'var(--text-primary)' }}>FOUNDERSKICK</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
          <span className="font-mono text-[9px] tracking-tighter uppercase" style={{ color: 'var(--text-ghost)' }}>Profile Setup</span>
        </div>
      </nav>


      <form onSubmit={handleSubmit} className="relative z-10 max-w-3xl mx-auto px-6 pt-28 pb-20">
        <div className="text-center mb-12">
          <h1 className="font-bebas text-5xl md:text-7xl tracking-tight mb-2" style={{ color: 'var(--text-primary)' }}>
            {profile ? 'EDIT YOUR ' : 'SET UP YOUR '}<span className="text-red-600">PROFILE</span>
          </h1>
          <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-[var(--text-muted)]">
            Tell us about yourself â€” join the founders network
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 border border-red-500/50 bg-red-500/10 text-red-400 font-mono text-sm rounded-lg">
            {errorMsg}
          </div>
        )}
        
        {successMsg && (
          <div className="mb-6 p-4 border border-green-500/50 bg-green-500/10 text-green-400 font-mono text-sm rounded-lg">
            {successMsg}
          </div>
        )}


        <section className="mb-10">
          {sectionTitle('Basic Info', 'Your public identity')}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Name</label>
              <input
                type="text"
                className={inputClass}
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className={labelClass}>Username</label>
              <input
                type="text"
                className={inputClass}
                placeholder="@johndoe"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="mt-5">
            <label className={labelClass}>Bio</label>
            <textarea
              className={`${inputClass} resize-none h-24`}
              placeholder="Tell the world about yourself..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={280}
            />
            <p className="text-right font-mono text-[9px] text-[var(--text-faint)] mt-1">{bio.length}/280</p>
          </div>
        </section>


        <section className="mb-10">
          {sectionTitle('Location', 'Where are you based?')}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <CustomSelect
                label="State"
                id="profile-state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                options={STATES}
                placeholder="Select State"
                required
              />
            </div>
            <div>
              <label className={labelClass}>District</label>
              <input
                type="text"
                className={inputClass}
                placeholder="Enter your district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              />
            </div>
          </div>
        </section>


        <section className="mb-10">
          {sectionTitle('Your Role', 'What best describes you?')}
          <CustomSelect
            id="profile-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            options={ROLES}
            placeholder="Select Role"
            required
          />
        </section>


        <section className="mb-10">
          {sectionTitle('Skills', 'Select your strengths â€” or add your own')}
          <div className="flex flex-wrap gap-2 mb-4">
            {SKILL_OPTIONS.map((skill) => (
              <Chip
                key={skill}
                label={skill}
                selected={selectedSkills.includes(skill)}
                onClick={() => toggleSkill(skill)}
              />
            ))}

            {selectedSkills
              .filter((s) => !SKILL_OPTIONS.includes(s))
              .map((skill) => (
                <Chip
                  key={skill}
                  label={skill}
                  selected
                  removable
                  onClick={() => toggleSkill(skill)}
                  onRemove={() => toggleSkill(skill)}
                />
              ))}
          </div>
          <div className="flex gap-3">
            <input
              type="text"
              className={`${inputClass} flex-1`}
              placeholder="Add a custom skill..."
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomSkill(); } }}
            />
            <button
              type="button"
              onClick={addCustomSkill}
              className="px-6 py-3 border border-[var(--border-primary)] rounded-lg font-mono text-[10px] tracking-widest uppercase text-[var(--text-tertiary)] hover:border-red-600/60 hover:text-red-400 transition-all"
            >
              Add
            </button>
          </div>
        </section>


        <section className="mb-12">
          {sectionTitle('Hashtags', `Select up to 5 tags that define you â€” ${selectedHashtags.length}/5 selected`)}

          {HASHTAG_GROUPS.map((group) => (
            <div key={group.title} className="mb-6">
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-red-500/70 mb-3">
                {group.title}
              </p>
              <div className="flex flex-wrap gap-2">
                {group.tags.map((tag) => {
                  const isSelected = selectedHashtags.includes(tag);
                  const isDisabled = !isSelected && selectedHashtags.length >= 5;
                  return (
                    <Chip
                      key={tag}
                      label={`#${tag}`}
                      selected={isSelected}
                      onClick={() => !isDisabled && toggleHashtag(tag)}
                    />
                  );
                })}
              </div>
            </div>
          ))}

          {selectedHashtags.length >= 5 && (
            <p className="font-mono text-[10px] text-red-400/80 mt-2 tracking-wider">
              âœ¦ Maximum 5 tags selected â€” remove one to pick a different tag.
            </p>
          )}
        </section>


        <div className="flex justify-center">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`group relative inline-flex items-center justify-center p-0.5 overflow-hidden text-sm font-medium text-[var(--text-primary)] rounded-full bg-gradient-to-br from-red-600 to-red-900 transition-transform ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:scale-105'}`}
          >
            <span className="relative px-16 py-4 transition-all ease-in duration-75 rounded-full group-hover:bg-opacity-0" style={{ backgroundColor: 'var(--bg-primary)' }}>
              <span className="font-mono tracking-[0.4em] uppercase">
                {isSubmitting ? 'Saving...' : profile ? 'Save Changes' : 'Launch Profile'}
              </span>
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileSetup;
