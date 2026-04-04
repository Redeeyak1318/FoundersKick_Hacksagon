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

  // Section 1 â€” Startup Details
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [problem, setProblem] = useState('');
  const [stage, setStage] = useState('');
  const [reason, setReason] = useState('');
  const [market, setMarket] = useState('');

  // Role â€” chip-based
  const [role, setRole] = useState('');
  const [customRoles, setCustomRoles] = useState([]);
  const [customRoleInput, setCustomRoleInput] = useState('');

  // Location
  const [locState, setLocState] = useState('');
  const [locDistrict, setLocDistrict] = useState('');

  // Section 2 â€” Solution + Contact
  const [solution, setSolution] = useState('');
  const [isPublicSolution, setIsPublicSolution] = useState(true);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [instagram, setInstagram] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [facebook, setFacebook] = useState('');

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
      <p className="font-mono text-[9px] text-red-400/90 mt-1.5 tracking-wider flex items-center gap-1">
        <span className="text-red-500">âœ¦</span> {errors[field]}
      </p>
    );
  };

  return (
    <div className="max-w-3xl mx-auto px-6 pt-8 pb-20 animate-fade-in">

      {/* Header */}
      <div className="mb-10">
        <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-2">
          New Venture
        </p>
        <h1 className="font-bebas text-5xl md:text-7xl tracking-tight leading-none">
          LAUNCH YOUR STARTUP
        </h1>
        <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-4" />
      </div>

      {/* Steps */}
      <div className="flex items-center gap-4 mb-10">
        {[1, 2].map((step) => (
          <button
            key={step}
            onClick={() => { if (step === 1 || canProceed) setSection(step); }}
            className={`
              flex items-center gap-3 px-5 py-2.5 rounded-full border transition-all duration-300 cursor-pointer
              ${section === step
                ? 'border-red-600/60 bg-red-600/10 text-red-400 shadow-[0_0_20px_rgba(255,45,45,0.1)]'
                : 'border-[var(--border-primary)] text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:text-[var(--text-tertiary)]'
              }
            `}
          >
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono border ${section === step ? 'border-red-600 text-red-400' : 'border-[var(--border-hover)] text-[var(--text-muted)]'
              }`}>
              {step}
            </span>
            <span className="font-mono text-[10px] tracking-widest uppercase">
              {step === 1 ? 'Startup Details' : 'Solution & Contact'}
            </span>
          </button>
        ))}
      </div>

      {/* Section 1 */}
      {section === 1 && (
        <div className="border border-[var(--border-primary)] rounded-2xl bg-[var(--bg-surface)] backdrop-blur-sm p-8 md:p-10 space-y-6">
          <FormInput label="Startup Name" id="startup-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. NeuralSync" required />
          <FormInput label="Tagline" id="startup-tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="One-liner that captures your vision" required />
          <FormTextarea label="Description" id="startup-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What does your startup do? Describe in detail..." required />
          <FormTextarea label="Problem Statement" id="startup-problem" value={problem} onChange={(e) => setProblem(e.target.value)} placeholder="What problem are you solving?" required />
          <FormSelect label="Development Stage" id="startup-stage" value={stage} onChange={(e) => setStage(e.target.value)} options={STAGES} placeholder="Select your stage..." required />
          <FormTextarea label="Reason to Work on This Problem" id="startup-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why are you passionate about solving this?" rows={3} required />
          <FormInput label="Target Market" id="startup-market" value={market} onChange={(e) => setMarket(e.target.value)} placeholder="e.g. Gen-Z remote workers, SaaS startups" />

          {/* Location */}
          <div className="space-y-3">
            <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)]">Location</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormSelect label="State" id="startup-state" value={locState} onChange={(e) => setLocState(e.target.value)} options={STATES} placeholder="Select state..." />
              <FormInput label="District" id="startup-district" value={locDistrict} onChange={(e) => setLocDistrict(e.target.value)} placeholder="Enter district..." />
            </div>
          </div>

          {/* Role Selector */}
          <div className="flex flex-col gap-3">
            <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)]">
              Your Role <span className="text-red-500 ml-1">*</span>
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
                className="flex-1 bg-[var(--bg-input)] border border-[var(--border-primary)] rounded-xl px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-red-600/50 transition-all duration-300"
              />
              <button type="button" onClick={addCustomRole} className="px-5 py-2.5 border border-[var(--border-primary)] rounded-xl font-mono text-[10px] tracking-widest uppercase text-[var(--text-tertiary)] hover:border-red-600/50 hover:text-red-400 transition-all cursor-pointer">
                Add
              </button>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              disabled={!canProceed}
              onClick={() => setSection(2)}
              className={`
                font-mono text-[10px] px-8 py-3 rounded-full uppercase tracking-widest transition-all duration-300 cursor-pointer
                ${canProceed
                  ? 'border border-red-600/60 text-red-400 hover:bg-red-600/10 hover:shadow-[0_0_24px_rgba(255,45,45,0.15)]'
                  : 'border border-[var(--border-primary)] text-[var(--text-faint)] cursor-not-allowed'
                }
              `}
            >
              Next â†’
            </button>
          </div>
        </div>
      )}

      {/* Section 2 */}
      {section === 2 && (
        <div className="space-y-8">
          <div className="border border-[var(--border-primary)] rounded-2xl bg-[var(--bg-surface)] backdrop-blur-sm p-8 md:p-10 space-y-6">
            <div className="flex items-center justify-between mb-2">
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)]">Solution</p>
            </div>
            <div>
              <FormTextarea label="Your Solution" id="startup-solution" value={solution} onChange={(e) => { setSolution(e.target.value); if (errors.solution) setErrors((prev) => ({ ...prev, solution: '' })); }} placeholder="Describe how you plan to solve the problem..." rows={5} required />
              {triedSubmit && <ErrorMsg field="solution" />}
            </div>
            <VisibilityToggle isPublic={isPublicSolution} onToggle={() => setIsPublicSolution(!isPublicSolution)} />
          </div>

          <div className="border border-[var(--border-primary)] rounded-2xl bg-[var(--bg-surface)] backdrop-blur-sm p-8 md:p-10 space-y-6">
            <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--text-muted)] mb-2">Contact Details</p>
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
              className="font-mono text-[10px] px-6 py-3 border border-[var(--border-primary)] rounded-full text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:text-[var(--text-tertiary)] transition-all uppercase tracking-widest cursor-pointer"
            >
              â† Back
            </button>
            <button
              onClick={handleLaunch}
              disabled={launching}
              className={`font-mono text-[10px] px-8 py-3 rounded-full uppercase tracking-widest transition-all duration-300 cursor-pointer border ${
                launching
                  ? 'border-[var(--border-primary)] text-[var(--text-faint)] cursor-not-allowed'
                  : 'border-red-600 bg-red-600/10 text-red-400 hover:bg-red-600/20 hover:shadow-[0_0_30px_rgba(255,45,45,0.2)]'
              }`}
            >
              {launching ? 'â³ Launching...' : 'ðŸš€ Launch Startup'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StartupLaunch;
