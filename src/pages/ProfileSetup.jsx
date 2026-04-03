import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Chip from '../components/Chip';

/* ── static data ───────────────────────────────────────────────── */

const COUNTRIES = ['India', 'United States', 'United Kingdom', 'Canada', 'Australia', 'Germany', 'Singapore', 'UAE', 'Other'];

const STATES_BY_COUNTRY = {
  India: ['Maharashtra', 'Karnataka', 'Delhi', 'Tamil Nadu', 'Telangana', 'Gujarat', 'Uttar Pradesh', 'West Bengal', 'Rajasthan', 'Kerala', 'Other'],
  'United States': ['California', 'New York', 'Texas', 'Florida', 'Washington', 'Massachusetts', 'Illinois', 'Other'],
  'United Kingdom': ['England', 'Scotland', 'Wales', 'Northern Ireland'],
  Canada: ['Ontario', 'British Columbia', 'Quebec', 'Alberta', 'Other'],
  Australia: ['New South Wales', 'Victoria', 'Queensland', 'Western Australia', 'Other'],
  Germany: ['Bavaria', 'Berlin', 'Hamburg', 'Hesse', 'Other'],
  Singapore: ['Singapore'],
  UAE: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Other'],
  Other: ['Other'],
};

const DISTRICTS_BY_STATE = {
  Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Other'],
  Karnataka: ['Bengaluru', 'Mysuru', 'Hubli', 'Mangaluru', 'Other'],
  Delhi: ['New Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Other'],
  Telangana: ['Hyderabad', 'Warangal', 'Nizamabad', 'Other'],
  Default: ['District 1', 'District 2', 'Other'],
};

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

/* ── component ─────────────────────────────────────────────────── */

const ProfileSetup = () => {
  const navigate = useNavigate();

  // basic info
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');

  // address
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');

  // role
  const [role, setRole] = useState('');

  // skills
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [customSkill, setCustomSkill] = useState('');

  // hashtags
  const [selectedHashtags, setSelectedHashtags] = useState([]);

  /* ── handlers ────────────────────────────────────────────────── */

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
      if (prev.length >= 5) return prev; // enforce max 5
      return [...prev, tag];
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const profile = {
      name,
      username,
      bio,
      country,
      state,
      district,
      role,
      skills: selectedSkills,
      hashtags: selectedHashtags,
    };
    localStorage.setItem('userProfile', JSON.stringify(profile));
    navigate('/dashboard');
  };

  /* ── derived data ────────────────────────────────────────────── */
  const stateOptions = STATES_BY_COUNTRY[country] || [];
  const districtOptions = DISTRICTS_BY_STATE[state] || DISTRICTS_BY_STATE.Default || [];

  /* ── shared input styles ─────────────────────────────────────── */
  const inputClass =
    'w-full bg-white/[0.04] border border-white/10 rounded-lg px-4 py-3 font-mono text-sm text-white placeholder-white/20 focus:outline-none focus:border-red-600/60 focus:ring-1 focus:ring-red-600/30 transition-all';

  const labelClass = 'block font-mono text-[10px] tracking-[0.25em] uppercase text-white/40 mb-2';

  const sectionTitle = (text, sub) => (
    <div className="mb-6">
      <h3 className="font-bebas text-2xl tracking-wide text-white/90">{text}</h3>
      {sub && <p className="font-mono text-[10px] tracking-widest uppercase text-white/30 mt-1">{sub}</p>}
      <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-3" />
    </div>
  );

  /* ── render ──────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-[#050505] relative overflow-hidden">
      {/* background effects */}
      <div className="fixed inset-0 dot-pattern opacity-20 pointer-events-none z-0" />
      <div className="scanline" />

      {/* top bar */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/60 backdrop-blur-md px-6 py-4 md:px-12 flex justify-between items-center">
        <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 border border-red-600 flex items-center justify-center">
            <div className="w-4 h-4 bg-red-600" />
          </div>
          <span className="font-bebas text-2xl tracking-widest text-white">FOUNDERSKICK</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
          <span className="font-mono text-[9px] tracking-tighter opacity-40 uppercase">Profile Setup</span>
        </div>
      </nav>

      {/* form */}
      <form onSubmit={handleSubmit} className="relative z-10 max-w-3xl mx-auto px-6 pt-28 pb-20">
        <div className="text-center mb-12">
          <h1 className="font-bebas text-5xl md:text-7xl tracking-tight mb-2">
            SET UP YOUR <span className="text-red-600">PROFILE</span>
          </h1>
          <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-white/40">
            Tell us about yourself — join the founders network
          </p>
        </div>

        {/* ── 1. Basic Info ──────────────────────────────── */}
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
            <p className="text-right font-mono text-[9px] text-white/20 mt-1">{bio.length}/280</p>
          </div>
        </section>

        {/* ── 2. Address ─────────────────────────────────── */}
        <section className="mb-10">
          {sectionTitle('Location', 'Where are you based?')}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className={labelClass}>Country</label>
              <select
                className={inputClass}
                value={country}
                onChange={(e) => { setCountry(e.target.value); setState(''); setDistrict(''); }}
                required
              >
                <option value="">Select Country</option>
                {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>State</label>
              <select
                className={inputClass}
                value={state}
                onChange={(e) => { setState(e.target.value); setDistrict(''); }}
                disabled={!country}
              >
                <option value="">Select State</option>
                {stateOptions.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>District</label>
              <select
                className={inputClass}
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                disabled={!state}
              >
                <option value="">Select District</option>
                {districtOptions.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
        </section>

        {/* ── 3. Role ────────────────────────────────────── */}
        <section className="mb-10">
          {sectionTitle('Your Role', 'What best describes you?')}
          <select
            className={inputClass}
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
          >
            <option value="">Select Role</option>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </section>

        {/* ── 4. Skills ──────────────────────────────────── */}
        <section className="mb-10">
          {sectionTitle('Skills', 'Select your strengths — or add your own')}
          <div className="flex flex-wrap gap-2 mb-4">
            {SKILL_OPTIONS.map((skill) => (
              <Chip
                key={skill}
                label={skill}
                selected={selectedSkills.includes(skill)}
                onClick={() => toggleSkill(skill)}
              />
            ))}
            {/* show custom skills that aren't in the default list */}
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
              className="px-6 py-3 border border-white/10 rounded-lg font-mono text-[10px] tracking-widest uppercase text-white/60 hover:border-red-600/60 hover:text-red-400 transition-all"
            >
              Add
            </button>
          </div>
        </section>

        {/* ── 5. Hashtags ────────────────────────────────── */}
        <section className="mb-12">
          {sectionTitle('Hashtags', `Select up to 5 tags that define you — ${selectedHashtags.length}/5 selected`)}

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
              ✦ Maximum 5 tags selected — remove one to pick a different tag.
            </p>
          )}
        </section>

        {/* ── Submit ──────────────────────────────────────── */}
        <div className="flex justify-center">
          <button
            type="submit"
            className="group relative inline-flex items-center justify-center p-0.5 overflow-hidden text-sm font-medium text-white rounded-full bg-gradient-to-br from-red-600 to-red-900 hover:scale-105 transition-transform"
          >
            <span className="relative px-16 py-4 transition-all ease-in duration-75 bg-black rounded-full group-hover:bg-opacity-0">
              <span className="font-mono tracking-[0.4em] uppercase">Launch Profile</span>
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileSetup;
