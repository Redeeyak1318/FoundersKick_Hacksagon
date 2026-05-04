import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import { Observer } from 'gsap/Observer';
import AuthModal from '../components/AuthModal';
import { useAuth } from '../backend/auth/AuthContext';
import './Landing.css';

gsap.registerPlugin(Observer);

const TOTAL_SECTIONS = 5;
const ANIMATION_DURATION = 0.8;
const ANIMATION_EASE = 'power2.out';
const DEBOUNCE_MS = 600;

/* ═══════════════════════════════════════════════════════════════
   SECTION COMPONENT — Stacked full-screen section
   ═══════════════════════════════════════════════════════════════ */
const FullSection = React.forwardRef(({ id, bgImage, children, className = '' }, ref) => (
  <section
    ref={ref}
    id={id}
    className={`fk-snap-section ${className}`}
  >
    <div className="fk-section-bg absolute inset-0 w-full h-full">
      <img
        src={bgImage}
        alt=""
        className="w-full h-full object-cover"
        loading={id === 'hero-section' ? 'eager' : 'lazy'}
      />
    </div>
    <div className="absolute inset-0 fk-overlay pointer-events-none" />
    <div className="relative z-10 h-full flex items-center">
      {children}
    </div>
  </section>
));

FullSection.displayName = 'FullSection';

/* ═══════════════════════════════════════════════════════════════
   LANDING PAGE
   ═══════════════════════════════════════════════════════════════ */
const Landing = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [currentSection, setCurrentSection] = useState(0);

  // Mutable refs for animation state
  const isAnimatingRef = useRef(false);
  const currentIndexRef = useRef(0);
  const containerElRef = useRef(null);
  const debounceTimerRef = useRef(null);

  // Section refs
  const heroRef = useRef(null);
  const problemRef = useRef(null);
  const buildRef = useRef(null);
  const communityRef = useRef(null);
  const outcomeRef = useRef(null);

  // Element refs for entry animations
  const heroHeadingRef = useRef(null);
  const heroSubRef = useRef(null);
  const heroBtnsRef = useRef(null);
  const heroBadgeRef = useRef(null);

  const problemHeadingRef = useRef(null);
  const problemSubRef = useRef(null);
  const problemTagsRef = useRef(null);
  const problemBtnRef = useRef(null);

  const buildHeadingRef = useRef(null);
  const buildSubRef = useRef(null);
  const buildChipsRef = useRef(null);

  const communityHeadingRef = useRef(null);
  const communitySubRef = useRef(null);
  const communityBtnsRef = useRef(null);
  const communityTestimonialRef = useRef(null);

  const outcomeHeadingRef = useRef(null);
  const outcomeSubRef = useRef(null);
  const outcomeBtnsRef = useRef(null);
  const outcomeProgressRef = useRef(null);

  const getSectionEl = useCallback((i) => {
    return [heroRef, problemRef, buildRef, communityRef, outcomeRef][i]?.current;
  }, []);

  const handleProtectedNav = (path) => {
    if (user && profile) navigate(path);
    else setIsAuthModalOpen(true);
  };

  /* ─── ENTRY ANIMATIONS PER SECTION ─── */
  const playEntryAnimation = useCallback((index) => {
    const tl = gsap.timeline({ delay: 0.15 });

    if (index === 0) {
      tl.fromTo(heroHeadingRef.current, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out' }, 0)
        .fromTo(heroSubRef.current, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }, 0.2)
      if (heroBtnsRef.current) {
        tl.fromTo(heroBtnsRef.current.children, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.12 }, 0.4);
      }
      tl.fromTo(heroBadgeRef.current, { y: 20, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.5)' }, 0.7);
    }

    if (index === 1) {
      tl.fromTo(problemHeadingRef.current, { x: -80, opacity: 0 }, { x: 0, opacity: 1, duration: 1, ease: 'power3.out' }, 0)
        .fromTo(problemSubRef.current, { x: -60, opacity: 0 }, { x: 0, opacity: 1, duration: 1, ease: 'power3.out' }, 0.15);
      if (problemTagsRef.current) {
        tl.fromTo(problemTagsRef.current.children, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.7)', stagger: 0.1 }, 0.35);
      }
      tl.fromTo(problemBtnRef.current, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, 0.55);
    }

    if (index === 2) {
      tl.fromTo(buildHeadingRef.current, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }, 0)
        .fromTo(buildSubRef.current, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }, 0.15);
      if (buildChipsRef.current) {
        const dirs = [{ x: -50, y: 20 }, { x: 0, y: 40 }, { x: 50, y: 20 }];
        Array.from(buildChipsRef.current.children).forEach((chip, i) => {
          const d = dirs[i] || { x: 0, y: 30 };
          tl.fromTo(chip, { x: d.x, y: d.y, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, 0.35 + i * 0.1);
        });
      }
    }

    if (index === 3) {
      tl.fromTo(communityHeadingRef.current, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }, 0)
        .fromTo(communitySubRef.current, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }, 0.15);
      if (communityBtnsRef.current) {
        tl.fromTo(communityBtnsRef.current.children, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.12 }, 0.35);
      }
      tl.fromTo(communityTestimonialRef.current, { y: 30, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.4)' }, 0.55);
    }

    if (index === 4) {
      tl.fromTo(outcomeHeadingRef.current, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }, 0)
        .fromTo(outcomeSubRef.current, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }, 0.15);
      if (outcomeBtnsRef.current) {
        tl.fromTo(outcomeBtnsRef.current.children, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.12 }, 0.35);
      }
      if (outcomeProgressRef.current) {
        const fill = outcomeProgressRef.current.querySelector('.fk-progress-fill');
        if (fill) tl.fromTo(fill, { width: '0%' }, { width: '80%', duration: 1.8, ease: 'power2.out' }, 0.5);
      }
    }
  }, []);

  /* ─── NAVIGATE BETWEEN SECTIONS ─── */
  const goToSection = useCallback((targetIndex, direction) => {
    if (isAnimatingRef.current) return;
    if (targetIndex < 0 || targetIndex >= TOTAL_SECTIONS) return;
    if (targetIndex === currentIndexRef.current) return;

    isAnimatingRef.current = true;
    const prevIndex = currentIndexRef.current;
    const currentEl = getSectionEl(prevIndex);
    const nextEl = getSectionEl(targetIndex);
    if (!currentEl || !nextEl) { isAnimatingRef.current = false; return; }

    currentIndexRef.current = targetIndex;
    setCurrentSection(targetIndex);

    // Disable pointer events during animation
    const container = containerElRef.current;
    if (container) container.classList.add('fk-animating');

    // Position incoming section off-screen (use yPercent only — no subpixel gaps)
    gsap.set(nextEl, {
      yPercent: direction === 'down' ? 100 : -100,
      scale: 1.02,
      opacity: 0.95,
      visibility: 'visible',
      zIndex: 2,
      force3D: true,
    });
    gsap.set(currentEl, { zIndex: 1 });

    const tl = gsap.timeline({
      defaults: { duration: ANIMATION_DURATION, ease: ANIMATION_EASE, force3D: true, overwrite: 'auto' },
      onComplete: () => {
        gsap.set(currentEl, { visibility: 'hidden', zIndex: 0, force3D: true });
        gsap.set(nextEl, { zIndex: 1, force3D: true });
        isAnimatingRef.current = false;
        // Re-enable pointer events
        if (container) container.classList.remove('fk-animating');
      },
    });

    // Outgoing section — slides fully out, no gap
    tl.to(currentEl, {
      yPercent: direction === 'down' ? -100 : 100,
      scale: 0.98,
      opacity: 0.95,
    }, 0);

    // Incoming section — slides in flush
    tl.to(nextEl, {
      yPercent: 0,
      scale: 1,
      opacity: 1,
    }, 0);

    // Entry animations start slightly after the slide begins
    tl.add(() => playEntryAnimation(targetIndex), 0.35);
  }, [getSectionEl, playEntryAnimation]);

  /* ─── INITIALIZE SECTIONS ─── */
  useEffect(() => {
    for (let i = 0; i < TOTAL_SECTIONS; i++) {
      const el = getSectionEl(i);
      if (!el) continue;
      if (i === 0) {
        gsap.set(el, { yPercent: 0, opacity: 1, scale: 1, visibility: 'visible', zIndex: 1, force3D: true });
      } else {
        gsap.set(el, { yPercent: 100, opacity: 0, scale: 1.02, visibility: 'hidden', zIndex: 0, force3D: true });
      }
    }
    // Hero entry animations
    playEntryAnimation(0);
  }, [getSectionEl, playEntryAnimation]);

  /* ─── GSAP OBSERVER — debounced, normalized ─── */
  useEffect(() => {
    const obs = Observer.create({
      type: 'wheel,touch,pointer',
      wheelSpeed: 1,
      tolerance: 10,
      preventDefault: true,
      onDown: () => {
        if (debounceTimerRef.current) return;
        goToSection(currentIndexRef.current + 1, 'down');
        debounceTimerRef.current = setTimeout(() => { debounceTimerRef.current = null; }, DEBOUNCE_MS);
      },
      onUp: () => {
        if (debounceTimerRef.current) return;
        goToSection(currentIndexRef.current - 1, 'up');
        debounceTimerRef.current = setTimeout(() => { debounceTimerRef.current = null; }, DEBOUNCE_MS);
      },
    });
    return () => {
      obs.kill();
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [goToSection]);

  /* ─── KEYBOARD NAVIGATION ─── */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        goToSection(currentIndexRef.current + 1, 'down');
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        goToSection(currentIndexRef.current - 1, 'up');
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToSection(0, 'up');
      } else if (e.key === 'End') {
        e.preventDefault();
        goToSection(TOTAL_SECTIONS - 1, 'down');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goToSection]);

  /* ─── DOT NAV CLICK ─── */
  const handleDotClick = (i) => {
    const dir = i > currentIndexRef.current ? 'down' : 'up';
    goToSection(i, dir);
  };

  return (
    <div ref={containerElRef} className="fk-landing fk-snap-container font-sans">
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />

      {/* ─── FIXED NAV ─── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 fk-nav ${currentSection > 0 ? 'fk-nav--scrolled' : ''}`} id="landing-nav">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center">
            <span className="font-display font-bold text-base tracking-wider text-white/90">FoundersKick</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => handleProtectedNav('/dashboard')} className="text-sm font-medium text-white/80 hover:text-white transition-colors duration-300">Home</button>
            <button onClick={() => handleProtectedNav('/about')} className="text-sm font-medium text-white/80 hover:text-white transition-colors duration-300">About</button>
            <button onClick={() => handleProtectedNav('/dashboard/explore')} className="text-sm font-medium text-white/80 hover:text-white transition-colors duration-300">Startup</button>
            <button onClick={() => handleProtectedNav('/dashboard/explore-network')} className="text-sm font-medium text-white/80 hover:text-white transition-colors duration-300">Contact</button>
          </div>
          <div className="flex items-center gap-5">
            <button onClick={() => setIsAuthModalOpen(true)} className="hidden md:block text-sm font-medium text-white/80 hover:text-white transition-colors duration-300">Login</button>
            {user && profile ? (
              <button onClick={() => navigate('/dashboard')} className="fk-btn fk-btn--nav-signin" id="nav-dashboard-btn">Dashboard</button>
            ) : (
              <button onClick={() => setIsAuthModalOpen(true)} className="fk-btn fk-btn--nav-signin" id="nav-signin-btn">Sign In</button>
            )}
          </div>
        </div>
      </nav>

      {/* ─── DOT NAVIGATION ─── */}
      <div className="fk-dot-nav">
        {Array.from({ length: TOTAL_SECTIONS }).map((_, i) => (
          <button
            key={i}
            className={`fk-dot ${currentSection === i ? 'fk-dot--active' : ''}`}
            onClick={() => handleDotClick(i)}
            aria-label={`Go to section ${i + 1}`}
          />
        ))}
      </div>

      {/* ═══ SECTION 1: HERO ═══ */}
      <FullSection ref={heroRef} id="hero-section" bgImage="/img1.jpeg" className="fk-hero-section">
        <div className="max-w-6xl mx-auto px-6 md:px-12 w-full">
          <div className="max-w-2xl">
            <h1 ref={heroHeadingRef} className="fk-hero-headline text-6xl md:text-7xl lg:text-[5.5rem] mb-6" style={{ opacity: 0 }}>
              &ldquo;BUILD YOUR<br />STARTUP<br />JOURNEY&rdquo;
            </h1>
            <p ref={heroSubRef} className="fk-hero-sub text-base md:text-lg font-light leading-relaxed max-w-md mb-10" style={{ opacity: 0 }}>
              From idea to execution — find your people, validate faster, and actually ship.
            </p>
            <div ref={heroBtnsRef} className="flex flex-wrap gap-4 mb-10">
              <button onClick={() => handleProtectedNav('/join')} className="fk-btn fk-btn--hero-primary" id="hero-start-btn" style={{ opacity: 0 }}>Start Now</button>
              <button onClick={() => handleProtectedNav('/community')} className="fk-btn fk-btn--hero-secondary" id="hero-explore-btn" style={{ opacity: 0 }}>Join Our Community</button>
            </div>
            <div ref={heroBadgeRef} className="fk-badge inline-flex items-center gap-2" style={{ opacity: 0 }}>
              <span className="fk-badge__dot" />
              <span className="text-sm font-medium text-white/90">500+ Student Builders</span>
            </div>
          </div>
        </div>
      </FullSection>

      {/* ═══ SECTION 2: PROBLEM ═══ */}
      <FullSection ref={problemRef} id="problem-section" bgImage="/img2.jpeg" className="fk-problem-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12 w-full">
          <div className="max-w-2xl">
            <h2 ref={problemHeadingRef} className="font-display font-bold text-4xl md:text-6xl lg:text-7xl leading-[0.95] tracking-tight text-white mb-6" style={{ opacity: 0 }}>
              Got Ideas But<br />No Direction?
            </h2>
            <p ref={problemSubRef} className="text-lg md:text-xl text-white/75 font-light leading-relaxed max-w-lg mb-10" style={{ opacity: 0 }}>
              Too many ideas. No clear path. No team.<br />
              Most student founders get stuck before they even start.
            </p>
            <div ref={problemTagsRef} className="flex flex-wrap gap-3 mb-10">
              <span className="fk-tag" style={{ opacity: 0 }}>No co-founder</span>
              <span className="fk-tag" style={{ opacity: 0 }}>No roadmap</span>
              <span className="fk-tag" style={{ opacity: 0 }}>No feedback</span>
            </div>
            <button ref={problemBtnRef} onClick={() => goToSection(2, 'down')} className="fk-btn fk-btn--primary fk-btn--lg" id="problem-cta-btn" style={{ opacity: 0 }}>
              See How It Works
            </button>
          </div>
        </div>
      </FullSection>

      {/* ═══ SECTION 3: BUILD ═══ */}
      <FullSection ref={buildRef} id="build-section" bgImage="/img3.jpeg" className="fk-build-section">
        <div className="fk-glow-effect" />
        <div className="max-w-7xl mx-auto px-6 md:px-12 w-full relative z-10">
          <div className="max-w-2xl">
            <h2 ref={buildHeadingRef} className="font-display font-bold text-4xl md:text-6xl lg:text-7xl leading-[0.95] tracking-tight text-white mb-6" style={{ opacity: 0 }}>
              Turn Ideas<br />Into Reality
            </h2>
            <p ref={buildSubRef} className="text-lg md:text-xl text-white/75 font-light leading-relaxed max-w-lg mb-10" style={{ opacity: 0 }}>
              Structured workflows. Real collaboration.<br />
              Build faster with people who actually execute.
            </p>
            <div ref={buildChipsRef} className="flex flex-wrap gap-3">
              <button onClick={() => handleProtectedNav('/features')} className="fk-chip" style={{ opacity: 0 }}>Idea Validation</button>
              <button onClick={() => handleProtectedNav('/features')} className="fk-chip" style={{ opacity: 0 }}>Build Sprints</button>
              <button onClick={() => handleProtectedNav('/features')} className="fk-chip" style={{ opacity: 0 }}>Project Tracking</button>
            </div>
          </div>
        </div>
      </FullSection>

      {/* ═══ SECTION 4: COMMUNITY ═══ */}
      <FullSection ref={communityRef} id="community-section" bgImage="/img4.jpeg" className="fk-community-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12 w-full">
          <div className="max-w-2xl">
            <h2 ref={communityHeadingRef} className="font-display font-bold text-4xl md:text-6xl lg:text-7xl leading-[0.95] tracking-tight text-white mb-6" style={{ opacity: 0 }}>
              Find Your Team.<br />Build Together.
            </h2>
            <p ref={communitySubRef} className="text-lg md:text-xl text-white/75 font-light leading-relaxed max-w-lg mb-10" style={{ opacity: 0 }}>
              Connect with builders, designers, and developers.<br />
              Not just networking -- real collaboration.
            </p>
            <div ref={communityBtnsRef} className="flex flex-wrap gap-4 mb-10">
              <button onClick={() => handleProtectedNav('/network')} className="fk-btn fk-btn--primary fk-btn--lg" id="community-find-btn" style={{ opacity: 0 }}>Find Co-founders</button>
              <button onClick={() => handleProtectedNav('/community')} className="fk-btn fk-btn--outline fk-btn--lg" id="community-join-btn" style={{ opacity: 0 }}>Join Discussions</button>
            </div>
            <div ref={communityTestimonialRef} className="fk-testimonial" style={{ opacity: 0 }}>
              <div className="fk-testimonial__arrow" />
              <p className="text-base md:text-lg font-medium text-white/95 leading-relaxed">
                &ldquo;Found my co-founder here in 2 weeks.&rdquo;
              </p>
              <span className="text-sm text-white/50 mt-2 block">-- A FoundersKick member</span>
            </div>
          </div>
        </div>
      </FullSection>

      {/* ═══ SECTION 5: OUTCOME ═══ */}
      <FullSection ref={outcomeRef} id="outcome-section" bgImage="/img5.jpeg" className="fk-outcome-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12 w-full">
          <div className="max-w-2xl">
            <h2 ref={outcomeHeadingRef} className="font-display font-bold text-4xl md:text-6xl lg:text-7xl leading-[0.95] tracking-tight text-white mb-6" style={{ opacity: 0 }}>
              Start Something<br />Big
            </h2>
            <p ref={outcomeSubRef} className="text-lg md:text-xl text-white/75 font-light leading-relaxed max-w-lg mb-10" style={{ opacity: 0 }}>
              Launch your startup. Pitch your ideas.<br />
              Be part of something that actually matters.
            </p>
            <div ref={outcomeBtnsRef} className="flex flex-wrap gap-4 mb-12">
              <button onClick={() => handleProtectedNav('/join')} className="fk-btn fk-btn--accent fk-btn--lg fk-btn--pulse" id="outcome-join-btn" style={{ opacity: 0 }}>Join FoundersKick</button>
              <button onClick={() => handleProtectedNav('/stories')} className="fk-btn fk-btn--outline fk-btn--lg" id="outcome-stories-btn" style={{ opacity: 0 }}>View Success Stories</button>
            </div>
            <div ref={outcomeProgressRef} className="fk-progress">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-white/80 tracking-wide uppercase">Funding Secured</span>
                <span className="text-sm font-semibold text-sage-300 fk-progress-percent">80%</span>
              </div>
              <div className="fk-progress-track">
                <div className="fk-progress-fill" />
              </div>
            </div>
          </div>
        </div>
        {/* Mini footer inside last section */}
        <footer className="absolute bottom-0 left-0 right-0 z-20 fk-footer bg-transparent" id="landing-footer">
          <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src="/logo.svg" alt="FoundersKick" className="w-6 h-6 opacity-60" />
              <span className="font-display font-semibold text-sm tracking-wider text-white/40">FOUNDERSKICK</span>
            </div>
            <div className="flex gap-6 text-xs text-white/50">
              <a href="#" className="hover:text-white/80 transition-colors">Privacy</a>
              <a href="#" className="hover:text-white/80 transition-colors">Terms</a>
              <a href="#" className="hover:text-white/80 transition-colors">Support</a>
            </div>
            <p className="text-xs text-white/30">
              &copy; {new Date().getFullYear()} FoundersKick. All rights reserved.
            </p>
          </div>
        </footer>
      </FullSection>
    </div>
  );
};

export default Landing;
