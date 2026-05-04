import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../backend/auth/AuthContext';
import { createStartup } from '../backend/services/startupService';
import FormInput from '../components/FormInput';
import FormTextarea from '../components/FormTextarea';
import FormSelect from '../components/FormSelect';
import VisibilityToggle from '../components/VisibilityToggle';
import Chip from '../components/Chip';

const STAGES = ['Idea', 'Validation', 'MVP', 'Early Traction', 'Growth'];
const ROLES = ['Founder', 'Co-Founder', 'Owner', 'Developer', 'Designer', 'Marketer'];
const HIRING_ROLES = ['Frontend Developer', 'Backend Developer', 'Full-Stack Developer', 'Designer', 'Marketing', 'Sales', 'Operations', 'Co-Founder', 'Content Creator'];

const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
  'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

const StartupLaunch = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [section, setSection] = useState(1);
  const [launching, setLaunching] = useState(false);

  // Section 1 — Startup Details
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [problem, setProblem] = useState('');
  const [stage, setStage] = useState('');
  const [reason, setReason] = useState('');
  const [market, setMarket] = useState('');

  // Role — chip-based
  const [role, setRole] = useState('');
  const [customRoles, setCustomRoles] = useState([]);
  const [customRoleInput, setCustomRoleInput] = useState('');

  // Location
  const [locState, setLocState] = useState('');
  const [locDistrict, setLocDistrict] = useState('');

  // Section 2 — Solution + Contact
  const [solution, setSolution] = useState('');
  const [isPublicSolution, setIsPublicSolution] = useState(true);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [instagram, setInstagram] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [facebook, setFacebook] = useState('');

  // Open Roles (hiring)
  const [openRoles, setOpenRoles] = useState([]);
  const [customHiringInput, setCustomHiringInput] = useState('');

  // Validation
  const [errors, setErrors] = useState({});
  const [triedSubmit, setTriedSubmit] = useState(false);

  // Scroll to top on step change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [section]);

  const activeRole = role || '';
  const canProceed = name.trim() && tagline.trim() && description.trim() && problem.trim() && stage && activeRole.trim() && reason.trim();

  const selectPresetRole = (r) => setRole(r);

  const addCustomRole = () => {
    const trimmed = customRoleInput.trim();
    if (!trimmed) return;
    if (!customRoles.includes(trimmed) && !ROLES.includes(trimmed)) {
      setCustomRoles((prev) => [...prev, trimmed]);
    }
    setRole(trimmed);
    setCustomRoleInput('');
  };

  const removeCustomRole = (r) => {
    setCustomRoles((prev) => prev.filter((cr) => cr !== r));
    if (role === r) setRole('');
  };

  const validateSection2 = () => {
    const newErrors = {};
    if (!solution.trim()) newErrors.solution = 'Solution is required';
    if (!email.trim()) newErrors.email = 'Email is required';
    if (!phone.trim()) newErrors.phone = 'Phone number is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLaunch = async () => {
    setTriedSubmit(true);
    if (!validateSection2()) return;
    if (!user) {
      alert('You must be logged in to launch a startup.');
      return;
    }

    setLaunching(true);

    const { data, error } = await createStartup(user.id, {
      name: name.trim(),
      tagline: tagline.trim(),
      description: description.trim(),
      problem: problem.trim(),
      stage,
      role: activeRole.trim(),
      reason: reason.trim(),
      market: market.trim(),
      solution: solution.trim(),
      isPublicSolution,
      locationState: locState,
      locationDistrict: locDistrict.trim(),
      contactEmail: email.trim(),
      contactPhone: phone.trim(),
      contactInstagram: instagram.trim(),
      contactLinkedin: linkedin.trim(),
      contactFacebook: facebook.trim(),
      openRoles,
    });

    setLaunching(false);

    if (error) {
      alert('Failed to launch startup: ' + error.message);
      return;
    }

    console.log('[StartupLaunch] Startup created:', data.id);
    navigate('/dashboard/my-startups');
  };

  const ErrorMsg = ({ field }) => {
    if (!errors[field]) return null;
    return (
      <p className="text-[10px] mt-1.5 tracking-wide flex items-center gap-1" style={{ color: 'var(--accent)' }}>
        <span style={{ color: 'var(--accent)' }}>✦</span> {errors[field]}
      </p>
    );
  };

  return (
    <div className="max-w-3xl mx-auto px-6 pt-8 pb-20 animate-fade-in">

      {/* Header */}
      <div className="mb-10">
        <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
          New Venture
        </p>
        <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
          Launch Your Startup
        </h1>
        <div className="h-px mt-4" style={{ backgroundColor: 'var(--border-primary)' }} />
      </div>

      {/* Steps */}
      <div className="flex items-center gap-4 mb-10">
        {[1, 2].map((step) => (
          <button
            key={step}
            onClick={() => { if (step === 1 || canProceed) setSection(step); }}
            className="flex items-center gap-3 px-5 py-2.5 rounded-full transition-all duration-200 cursor-pointer"
            style={{
              border: section === step
                ? '1px solid var(--border-active)'
                : '1px solid var(--border-primary)',
              backgroundColor: section === step
                ? 'rgba(var(--accent-rgb), 0.08)'
                : 'transparent',
              color: section === step
                ? 'var(--accent)'
                : 'var(--text-muted)',
              boxShadow: section === step ? 'var(--shadow-accent-glow)' : 'none',
            }}
          >
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono"
              style={{
                border: section === step
                  ? '1px solid var(--accent)'
                  : '1px solid var(--border-hover)',
                color: section === step
                  ? 'var(--accent)'
                  : 'var(--text-muted)',
              }}
            >
              {step}
            </span>
            <span className="text-[11px] tracking-wide uppercase font-medium">
              {step === 1 ? 'Startup Details' : 'Solution & Contact'}
            </span>
          </button>
        ))}
      </div>

      {/* Section 1 */}
      {section === 1 && (
        <div
          className="rounded-2xl p-8 md:p-10 space-y-6"
          style={{
            backgroundColor: 'var(--card-bg)',
            border: '1px solid var(--border-primary)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <FormInput label="Startup Name" id="startup-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. NeuralSync" required />
          <FormInput label="Tagline" id="startup-tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="One-liner that captures your vision" required />
          <FormTextarea label="Description" id="startup-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What does your startup do? Describe in detail..." required />
          <FormTextarea label="Problem Statement" id="startup-problem" value={problem} onChange={(e) => setProblem(e.target.value)} placeholder="What problem are you solving?" required />
          <FormSelect label="Development Stage" id="startup-stage" value={stage} onChange={(e) => setStage(e.target.value)} options={STAGES} placeholder="Select your stage..." required />
          <FormTextarea label="Reason to Work on This Problem" id="startup-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why are you passionate about solving this?" rows={3} required />
          <FormInput label="Target Market" id="startup-market" value={market} onChange={(e) => setMarket(e.target.value)} placeholder="e.g. Gen-Z remote workers, SaaS startups" />

          {/* Location */}
          <div className="space-y-3">
            <span className="text-[11px] tracking-[0.15em] uppercase font-semibold" style={{ color: 'var(--text-secondary)' }}>Location</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormSelect label="State" id="startup-state" value={locState} onChange={(e) => setLocState(e.target.value)} options={STATES} placeholder="Select state..." />
              <FormInput label="District" id="startup-district" value={locDistrict} onChange={(e) => setLocDistrict(e.target.value)} placeholder="Enter district..." />
            </div>
          </div>

          {/* Role Selector */}
          <div className="flex flex-col gap-3">
            <span className="text-[11px] tracking-[0.15em] uppercase font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Your Role <span className="ml-1" style={{ color: 'var(--accent)' }}>*</span>
            </span>
            <div className="flex flex-wrap gap-2">
              {ROLES.map((r) => (
                <Chip key={r} label={r} selected={role === r} onClick={() => selectPresetRole(r)} />
              ))}
              {customRoles.map((r) => (
                <Chip key={r} label={r} selected={role === r} removable onClick={() => setRole(r)} onRemove={() => removeCustomRole(r)} />
              ))}
            </div>
            <div className="flex items-center gap-3 mt-1">
              <input
                type="text"
                value={customRoleInput}
                onChange={(e) => setCustomRoleInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomRole(); } }}
                placeholder="Add a custom role..."
                className="flex-1 rounded-xl px-4 py-2.5 text-sm focus:outline-none transition-all duration-200"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-primary)',
                  color: 'var(--text-primary)',
                  boxShadow: 'var(--shadow-button)',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--border-active)';
                  e.target.style.boxShadow = 'var(--shadow-accent-glow)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'var(--border-primary)';
                  e.target.style.boxShadow = 'var(--shadow-button)';
                }}
              />
              <button
                type="button"
                onClick={addCustomRole}
                className="px-5 py-2.5 rounded-xl text-[11px] tracking-wide uppercase transition-all duration-200 cursor-pointer"
                style={{
                  border: '1px solid var(--border-primary)',
                  color: 'var(--text-secondary)',
                  boxShadow: 'var(--shadow-button)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-active)';
                  e.currentTarget.style.color = 'var(--accent)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-primary)';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }}
              >
                Add
              </button>
            </div>
          </div>

          {/* Open Roles (Hiring) */}
          <div className="flex flex-col gap-3">
            <span className="text-[11px] tracking-[0.15em] uppercase font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Open Positions <span className="text-[var(--text-faint)] text-[9px] ml-1 normal-case tracking-normal">(roles you're hiring for)</span>
            </span>
            <div className="flex flex-wrap gap-2">
              {HIRING_ROLES.map((r) => (
                <Chip
                  key={r}
                  label={r}
                  selected={openRoles.includes(r)}
                  onClick={() => setOpenRoles((prev) => prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r])}
                />
              ))}
              {openRoles.filter(r => !HIRING_ROLES.includes(r)).map((r) => (
                <Chip
                  key={r}
                  label={r}
                  selected
                  removable
                  onClick={() => {}}
                  onRemove={() => setOpenRoles((prev) => prev.filter(x => x !== r))}
                />
              ))}
            </div>
            <div className="flex items-center gap-3 mt-1">
              <input
                type="text"
                value={customHiringInput}
                onChange={(e) => setCustomHiringInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const trimmed = customHiringInput.trim();
                    if (trimmed && !openRoles.includes(trimmed)) {
                      setOpenRoles(prev => [...prev, trimmed]);
                    }
                    setCustomHiringInput('');
                  }
                }}
                placeholder="Add a custom position..."
                className="flex-1 rounded-xl px-4 py-2.5 text-sm focus:outline-none transition-all duration-200"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-primary)',
                  color: 'var(--text-primary)',
                  boxShadow: 'var(--shadow-button)',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--border-active)';
                  e.target.style.boxShadow = 'var(--shadow-accent-glow)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'var(--border-primary)';
                  e.target.style.boxShadow = 'var(--shadow-button)';
                }}
              />
              <button
                type="button"
                onClick={() => {
                  const trimmed = customHiringInput.trim();
                  if (trimmed && !openRoles.includes(trimmed)) {
                    setOpenRoles(prev => [...prev, trimmed]);
                  }
                  setCustomHiringInput('');
                }}
                className="px-5 py-2.5 rounded-xl text-[11px] tracking-wide uppercase transition-all duration-200 cursor-pointer"
                style={{
                  border: '1px solid var(--border-primary)',
                  color: 'var(--text-secondary)',
                  boxShadow: 'var(--shadow-button)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-active)';
                  e.currentTarget.style.color = 'var(--accent)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-primary)';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }}
              >
                Add
              </button>
            </div>
            {openRoles.length > 0 && (
              <p className="font-mono text-[9px] text-green-400/50 tracking-wider">
                ✓ {openRoles.length} position{openRoles.length > 1 ? 's' : ''} listed
              </p>
            )}
          </div>

          <div className="flex justify-end pt-4">
            <button
              disabled={!canProceed}
              onClick={() => setSection(2)}
              className="text-sm px-8 py-3 rounded-full uppercase tracking-wide font-semibold transition-all duration-200 cursor-pointer"
              style={{
                border: canProceed
                  ? '1px solid var(--border-active)'
                  : '1px solid var(--border-primary)',
                color: canProceed ? 'var(--accent)' : 'var(--text-faint)',
                backgroundColor: canProceed ? 'rgba(var(--accent-rgb), 0.06)' : 'transparent',
                boxShadow: canProceed ? 'var(--shadow-button)' : 'none',
                cursor: canProceed ? 'pointer' : 'not-allowed',
              }}
            >
              Next →
            </button>
          </div>
        </div>
      )}

      {/* Section 2 */}
      {section === 2 && (
        <div className="space-y-8">
          <div
            className="rounded-2xl p-8 md:p-10 space-y-6"
            style={{
              backgroundColor: 'var(--card-bg)',
              border: '1px solid var(--border-primary)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] tracking-[0.15em] uppercase font-semibold" style={{ color: 'var(--text-secondary)' }}>Solution</p>
            </div>
            <div>
              <FormTextarea label="Your Solution" id="startup-solution" value={solution} onChange={(e) => { setSolution(e.target.value); if (errors.solution) setErrors((prev) => ({ ...prev, solution: '' })); }} placeholder="Describe how you plan to solve the problem..." rows={5} required />
              {triedSubmit && <ErrorMsg field="solution" />}
            </div>
            <VisibilityToggle isPublic={isPublicSolution} onToggle={() => setIsPublicSolution(!isPublicSolution)} />
          </div>

          <div
            className="rounded-2xl p-8 md:p-10 space-y-6"
            style={{
              backgroundColor: 'var(--card-bg)',
              border: '1px solid var(--border-primary)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <p className="text-[11px] tracking-[0.15em] uppercase font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Contact Details</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <FormInput label="Email" id="contact-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors((prev) => ({ ...prev, email: '' })); }} placeholder="you@startup.com" required />
                {triedSubmit && <ErrorMsg field="email" />}
              </div>
              <div>
                <FormInput label="Phone Number" id="contact-phone" type="tel" value={phone} onChange={(e) => { setPhone(e.target.value); if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' })); }} placeholder="+91 98765 43210" required />
                {triedSubmit && <ErrorMsg field="phone" />}
              </div>
              <FormInput label="Instagram" id="contact-instagram" value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="@handle" />
              <FormInput label="LinkedIn" id="contact-linkedin" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} placeholder="linkedin.com/in/..." />
              <FormInput label="Facebook" id="contact-facebook" value={facebook} onChange={(e) => setFacebook(e.target.value)} placeholder="facebook.com/..." />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              onClick={() => setSection(1)}
              className="text-sm px-6 py-3 rounded-full font-medium transition-all duration-200 uppercase tracking-wide cursor-pointer"
              style={{
                border: '1px solid var(--border-primary)',
                color: 'var(--text-muted)',
                boxShadow: 'var(--shadow-button)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-hover)';
                e.currentTarget.style.color = 'var(--text-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-primary)';
                e.currentTarget.style.color = 'var(--text-muted)';
              }}
            >
              ← Back
            </button>
            <button
              onClick={handleLaunch}
              disabled={launching}
              className="text-sm px-8 py-3 rounded-full uppercase tracking-wide font-semibold transition-all duration-200 cursor-pointer"
              style={{
                border: launching
                  ? '1px solid var(--border-primary)'
                  : '1px solid var(--accent)',
                color: launching ? 'var(--text-faint)' : 'var(--accent)',
                backgroundColor: launching
                  ? 'transparent'
                  : 'rgba(var(--accent-rgb), 0.08)',
                boxShadow: launching ? 'none' : 'var(--shadow-accent-glow)',
                cursor: launching ? 'not-allowed' : 'pointer',
              }}
            >
              {launching ? 'Launching...' : 'Launch Startup'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StartupLaunch;
