import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FormInput from '../components/FormInput';
import FormTextarea from '../components/FormTextarea';
import FormSelect from '../components/FormSelect';

const STAGES = ['Idea', 'Validation', 'MVP', 'Early Traction', 'Growth'];

const StartupLaunch = () => {
  const navigate = useNavigate();
  const [section, setSection] = useState(1);

  // Section 1 — Startup Details
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [problem, setProblem] = useState('');
  const [stage, setStage] = useState('');
  const [reason, setReason] = useState('');
  const [market, setMarket] = useState('');

  // Section 2 — Solution + Contact
  const [solution, setSolution] = useState('');
  const [isPublicSolution, setIsPublicSolution] = useState(true);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [instagram, setInstagram] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [facebook, setFacebook] = useState('');

  const canProceed = name.trim() && tagline.trim() && description.trim() && problem.trim() && stage;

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

      {/* Step Indicator */}
      <div className="flex items-center gap-4 mb-10">
        {[1, 2].map((step) => (
          <button
            key={step}
            onClick={() => { if (step === 1 || canProceed) setSection(step); }}
            className={`
              flex items-center gap-3 px-5 py-2.5 rounded-full border transition-all duration-300 cursor-pointer
              ${section === step
                ? 'border-red-600/60 bg-red-600/10 text-red-400 shadow-[0_0_20px_rgba(255,45,45,0.1)]'
                : 'border-white/10 text-white/30 hover:border-white/20 hover:text-white/50'
              }
            `}
          >
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono border ${
              section === step ? 'border-red-600 text-red-400' : 'border-white/20 text-white/30'
            }`}>
              {step}
            </span>
            <span className="font-mono text-[10px] tracking-widest uppercase">
              {step === 1 ? 'Startup Details' : 'Solution & Contact'}
            </span>
          </button>
        ))}
      </div>

      {/* Section 1: Startup Details */}
      {section === 1 && (
        <div className="border border-white/10 rounded-2xl bg-white/[0.02] backdrop-blur-sm p-8 md:p-10 space-y-6">
          <FormInput
            label="Startup Name"
            id="startup-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. NeuralSync"
            required
          />
          <FormInput
            label="Tagline"
            id="startup-tagline"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="One-liner that captures your vision"
            required
          />
          <FormTextarea
            label="Description"
            id="startup-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What does your startup do? Describe in detail..."
            required
          />
          <FormTextarea
            label="Problem Statement"
            id="startup-problem"
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            placeholder="What problem are you solving?"
            required
          />
          <FormSelect
            label="Development Stage"
            id="startup-stage"
            value={stage}
            onChange={(e) => setStage(e.target.value)}
            options={STAGES}
            placeholder="Select your stage..."
            required
          />
          <FormTextarea
            label="Reason to Work on This Problem"
            id="startup-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Why are you passionate about solving this?"
            rows={3}
          />
          <FormInput
            label="Target Market"
            id="startup-market"
            value={market}
            onChange={(e) => setMarket(e.target.value)}
            placeholder="e.g. Gen-Z remote workers, SaaS startups"
          />

          <div className="flex justify-end pt-4">
            <button
              disabled={!canProceed}
              onClick={() => setSection(2)}
              className={`
                font-mono text-[10px] px-8 py-3 rounded-full uppercase tracking-widest transition-all duration-300 cursor-pointer
                ${canProceed
                  ? 'border border-red-600/60 text-red-400 hover:bg-red-600/10 hover:shadow-[0_0_24px_rgba(255,45,45,0.15)]'
                  : 'border border-white/10 text-white/20 cursor-not-allowed'
                }
              `}
            >
              Next →
            </button>
          </div>
        </div>
      )}

      {/* Section 2: Solution + Contact */}
      {section === 2 && (
        <div className="space-y-8">
          {/* Solution Card */}
          <div className="border border-white/10 rounded-2xl bg-white/[0.02] backdrop-blur-sm p-8 md:p-10 space-y-6">
            <div className="flex items-center justify-between mb-2">
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/40">Solution</p>
            </div>
            <FormTextarea
              label="Your Solution"
              id="startup-solution"
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              placeholder="Describe how you plan to solve the problem..."
              rows={5}
            />

            {/* Visibility Toggle — placeholder, will be enhanced in next commit */}
            <div className="flex items-center gap-4">
              <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/40">
                Solution Visibility
              </span>
              <button
                type="button"
                onClick={() => setIsPublicSolution(!isPublicSolution)}
                className={`
                  relative inline-flex items-center gap-2 px-4 py-2 rounded-full border font-mono text-[10px] tracking-widest uppercase transition-all duration-300 cursor-pointer
                  ${isPublicSolution
                    ? 'border-green-500/50 bg-green-500/10 text-green-400'
                    : 'border-amber-500/50 bg-amber-500/10 text-amber-400'
                  }
                `}
              >
                {isPublicSolution ? '🌐 Public' : '🔒 Private'}
              </button>
            </div>
            <p className="font-mono text-[9px] text-white/20">
              {isPublicSolution
                ? 'Your solution will be visible to everyone in listings.'
                : 'Your solution will be hidden from public listings.'
              }
            </p>
          </div>

          {/* Contact Card */}
          <div className="border border-white/10 rounded-2xl bg-white/[0.02] backdrop-blur-sm p-8 md:p-10 space-y-6">
            <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/40 mb-2">Contact Details</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormInput
                label="Email"
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@startup.com"
              />
              <FormInput
                label="Phone Number"
                id="contact-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 234 567 8900"
              />
              <FormInput
                label="Instagram"
                id="contact-instagram"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="@handle"
              />
              <FormInput
                label="LinkedIn"
                id="contact-linkedin"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                placeholder="linkedin.com/in/..."
              />
              <FormInput
                label="Facebook"
                id="contact-facebook"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                placeholder="facebook.com/..."
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4">
            <button
              onClick={() => setSection(1)}
              className="font-mono text-[10px] px-6 py-3 border border-white/10 rounded-full text-white/40 hover:border-white/20 hover:text-white/60 transition-all uppercase tracking-widest cursor-pointer"
            >
              ← Back
            </button>
            <button
              onClick={() => {/* submission logic in later commit */}}
              className="font-mono text-[10px] px-8 py-3 rounded-full uppercase tracking-widest transition-all duration-300 cursor-pointer border border-red-600 bg-red-600/10 text-red-400 hover:bg-red-600/20 hover:shadow-[0_0_30px_rgba(255,45,45,0.2)]"
            >
              🚀 Launch Startup
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StartupLaunch;
