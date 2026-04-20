import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthModal from '../components/AuthModal';
import { useAuth } from '../backend/auth/AuthContext';
import './Landing.css';

/* ═══════════════════════════════════════════════════════════════
   CONTENT DATA — ALL UNIQUE IMAGES
   ═══════════════════════════════════════════════════════════════ */
const FOUNDERS = [
  { name: 'Arjun Mehta', tagline: 'Building the future of fintech', img: '/landing/cinematic/founder_01.png' },
  { name: 'Priya Sharma', tagline: 'AI-first product visionary', img: '/landing/cinematic/founder_02.png' },
  { name: 'Kai Tanaka', tagline: 'Zero-to-one growth architect', img: '/landing/cinematic/founder_03.png' },
  { name: 'Zara Chen', tagline: 'Deep tech × design thinker', img: '/landing/cinematic/founder_04.png' },
  { name: 'Ravi Desai', tagline: 'Full-stack builder & operator', img: '/landing/cinematic/founder_05.png' },
  { name: 'Mira Patel', tagline: 'Community-led growth strategist', img: '/landing/cinematic/founder_06.png' },
];

const THINKING = [
  {
    img: '/landing/cinematic/thinking_01.png',
    quote: 'The best founders don\'t wait for perfect — they ship, learn, and iterate at midnight.',
    desc: 'Late nights aren\'t about hustle culture. They\'re about obsession with the problem you\'re solving.',
  },
  {
    img: '/landing/cinematic/thinking_02.png',
    quote: 'Strategy without execution is hallucination. Plans mean nothing until they hit the board.',
    desc: 'Every whiteboard session is a battlefield. Map the territory, then move fast.',
  },
  {
    img: '/landing/cinematic/thinking_03.png',
    quote: 'Code is the language of creation. Every keystroke builds a universe.',
    desc: 'Technical founders think in systems. They see architecture where others see complexity.',
  },
  {
    img: '/landing/cinematic/thinking_04.png',
    quote: 'The co-founder relationship is the most important decision you\'ll ever make.',
    desc: 'Two minds aligned on vision, divergent in skill. That\'s where magic happens.',
  },
];

const PLAYBOOKS = [
  { title: 'Growth Hacking 101', category: 'Growth', img: '/landing/cinematic/playbook_01.png', large: true },
  { title: 'Technical Architecture', category: 'Engineering', img: '/landing/cinematic/playbook_02.png' },
  { title: 'Brand Identity Systems', category: 'Branding', img: '/landing/cinematic/playbook_03.png' },
  { title: 'Fundraising Playbook', category: 'Finance', img: '/landing/cinematic/playbook_04.png' },
  { title: 'Product-Market Fit', category: 'Strategy', img: '/landing/cinematic/playbook_05.png', large: true },
];

const FEATURES = [
  { num: '01', heading: 'BUILD\nFASTER', sub: 'From idea to MVP in weeks, not months. Our AI tools and builder network accelerate everything.' },
  { num: '02', heading: 'CONNECT\nSMARTER', sub: 'Find your co-founder, advisor, or first hire through intelligent matching — not random networking.' },
  { num: '03', heading: 'EXECUTE\nBETTER', sub: 'Playbooks, templates, and real founder wisdom. Stop guessing. Start shipping.' },
];

const STATS = [
  { number: '10K+', label: 'Builders' },
  { number: '50+', label: 'Cities' },
  { number: '100+', label: 'Projects' },
  { number: '24/7', label: 'Community' },
];

/* ═══════════════════════════════════════════════════════════════
   ANIMATED COUNTER COMPONENT
   ═══════════════════════════════════════════════════════════════ */
const AnimatedNumber = ({ target, suffix = '' }) => {
  const ref = useRef(null);
  const [display, setDisplay] = useState('0');
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const numericTarget = parseInt(target.replace(/\D/g, ''), 10);
          if (isNaN(numericTarget)) { setDisplay(target); return; }
          const duration = 2000;
          const start = performance.now();
          const animate = (now) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(numericTarget * eased).toLocaleString() + suffix);
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, suffix]);

  return <span ref={ref}>{display}</span>;
};

/* ═══════════════════════════════════════════════════════════════
   LANDING PAGE
   ═══════════════════════════════════════════════════════════════ */
const Landing = () => {
  const navigate = useNavigate();
  const { user, profile, profileLoading } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Post-OAuth redirect handling
  useEffect(() => {
    const hash = window.location.hash;
    const isOAuthCallback = hash && (hash.includes('access_token') || hash.includes('type=recovery'));
    if (isOAuthCallback && user && !profileLoading) {
      if (profile) navigate('/dashboard', { replace: true });
      else navigate('/setup-profile', { replace: true });
    }
  }, [user, profile, profileLoading, navigate]);

  const handleProtectedNav = (path) => {
    if (user && profile) navigate(path);
    else setIsAuthModalOpen(true);
  };

  // Button ripple effect
  const handleBtnMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', ((e.clientX - rect.left) / rect.width * 100) + '%');
    e.currentTarget.style.setProperty('--y', ((e.clientY - rect.top) / rect.height * 100) + '%');
  };

  // Intersection observer for scroll-reveal
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('landing-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    document.querySelectorAll('.landing-reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="landing-page landing-cinematic">
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />

      {/* ─── NAV ─── */}
      <nav className="landing-nav" id="landing-nav">
        <div className="landing-nav__left">
          <img src="/logo.svg" alt="FoundersKick Logo" className="landing-nav__logo" />
          <span className="landing-nav__brand">FOUNDERSKICK</span>
        </div>
        <div className="landing-nav__links">
          <button onClick={() => handleProtectedNav('/dashboard/explore')} className="landing-nav__link">Explore</button>
          <button onClick={() => handleProtectedNav('/dashboard/explore-network')} className="landing-nav__link">Network</button>
          <button onClick={() => handleProtectedNav('/dashboard')} className="landing-nav__link">Community</button>
        </div>
        <div className="landing-nav__actions">
          {user && profile ? (
            <button onClick={() => navigate('/dashboard')} className="landing-btn landing-btn--primary" id="nav-dashboard-btn" onMouseMove={handleBtnMouseMove}>
              DASHBOARD
            </button>
          ) : (
            <button onClick={() => setIsAuthModalOpen(true)} className="landing-btn landing-btn--outline" id="nav-signin-btn" onMouseMove={handleBtnMouseMove}>
              SIGN IN
            </button>
          )}
        </div>
      </nav>

      {/* ═══ 1. HERO — CINEMATIC FULLSCREEN ═══ */}
      <section className="landing-hero" id="hero-section">
        <div className="landing-hero__bg">
          <img src="/landing/cinematic/hero.png" alt="Cinematic founder" loading="eager" />
        </div>
        <div className="landing-hero__grain" />
        <div className="landing-hero__overlay" />
        <div className="landing-hero__overlay-left" />

        {/* Floating glassmorphism cards — positioned in right-side negative space */}
        <div className="landing-hero__float landing-hero__float--1">
          <span className="landing-hero__float-text">▲ 127% GROWTH</span>
        </div>
        <div className="landing-hero__float landing-hero__float--2">
          <span className="landing-hero__float-text">◆ SERIES A READY</span>
        </div>
        <div className="landing-hero__float landing-hero__float--3">
          <span className="landing-hero__float-text">● 24 ACTIVE NOW</span>
        </div>

        <div className="landing-hero__container">
          <div className="landing-hero__content">
            {/* Eyebrow */}
            <span className="landing-hero__label">#1 PLATFORM FOR BUILDERS</span>

            {/* Main heading — two-line split for premium compact feel */}
            <h1 className="landing-hero__heading">
              <span className="landing-hero__heading-line">FOUNDERS</span>
              <span className="landing-hero__heading-line">KICK</span>
            </h1>

            {/* Subheading */}
            <p className="landing-hero__subtext">
              Build like a founder. Think like a brand.<br />Execute like a machine.
            </p>

            {/* CTA buttons — properly grouped */}
            <div className="landing-hero__buttons">
              <button onClick={() => document.getElementById('builders-section')?.scrollIntoView({ behavior: 'smooth' })} className="landing-btn landing-btn--primary" id="hero-explore-btn" onMouseMove={handleBtnMouseMove}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                EXPLORE
              </button>
              <button onClick={() => setIsAuthModalOpen(true)} className="landing-btn landing-btn--outline" id="hero-join-btn" onMouseMove={handleBtnMouseMove}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
                JOIN COMMUNITY
              </button>
            </div>

            {/* Meta stats row */}
            <div className="landing-hero__meta">
              <div className="landing-hero__meta-item">
                <span className="landing-hero__meta-value">10K+</span>
                <span className="landing-hero__meta-label">founders</span>
              </div>
              <div className="landing-hero__meta-divider" />
              <div className="landing-hero__meta-item">
                <span className="landing-hero__meta-value">Global</span>
                <span className="landing-hero__meta-label">network</span>
              </div>
              <div className="landing-hero__meta-divider" />
              <div className="landing-hero__meta-item">
                <span className="landing-hero__meta-value">Daily</span>
                <span className="landing-hero__meta-label">insights</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ 2. BUILDER ENERGY STRIP ═══ */}
      <section className="landing-builders" id="builders-section">
        <h2 className="landing-builders__title landing-reveal">Trending Builders</h2>
        <div className="landing-builders__scroll-wrapper">
          <div className="landing-builders__scroll">
            {FOUNDERS.map((f, i) => (
              <div key={i} className="landing-builder-card landing-reveal" style={{ transitionDelay: `${i * 0.1}s` }}>
                <div className="landing-builder-card__img-wrap">
                  <img src={f.img} alt={f.name} className="landing-builder-card__img" loading="lazy" />
                  <div className="landing-builder-card__gradient" />
                </div>
                <div className="landing-builder-card__info">
                  <h3 className="landing-builder-card__name">{f.name}</h3>
                  <p className="landing-builder-card__tag">{f.tagline}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ 3. HOW FOUNDERS THINK ═══ */}
      <section className="landing-thinking" id="thinking-section">
        <h2 className="landing-thinking__section-title landing-reveal">
          How Founders<br/>Think
        </h2>
        {THINKING.map((t, i) => (
          <div key={i} className={`landing-thinking__block ${i % 2 !== 0 ? 'landing-thinking__block--reverse' : ''}`}>
            <div className={`landing-thinking__image landing-reveal ${i % 2 === 0 ? 'landing-reveal--left' : 'landing-reveal--right'}`}>
              <img src={t.img} alt={t.quote.slice(0, 30)} loading="lazy" />
            </div>
            <div className={`landing-thinking__text landing-reveal ${i % 2 === 0 ? 'landing-reveal--right' : 'landing-reveal--left'}`}>
              <p className="landing-thinking__quote">{t.quote}</p>
              <p className="landing-thinking__desc">{t.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* ═══ 4. FEATURE EXPERIENCE — APPLE STYLE ═══ */}
      <section className="landing-features" id="features-section">
        {FEATURES.map((f, i) => (
          <div key={i} className="landing-feature-section">
            <span className="landing-feature__number landing-reveal">{f.num}</span>
            <h2 className="landing-feature__heading landing-reveal" style={{ whiteSpace: 'pre-line' }}>
              {f.heading}
            </h2>
            <p className="landing-feature__sub landing-reveal">{f.sub}</p>
            <div className="landing-feature__line landing-reveal" />
          </div>
        ))}
      </section>

      {/* ═══ 5. VIDEO / MOTION SECTION ═══ */}
      <section className="landing-video" id="video-section">
        <div className="landing-video__bg">
          <img src="/landing/cinematic/video_bg.png" alt="Cinematic cityscape" loading="lazy" />
        </div>
        <div className="landing-video__overlay" />
        <div className="landing-video__content landing-reveal">
          <div className="landing-video__play">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
          </div>
          <h2 className="landing-video__text">This is not content.<br/>This is execution.</h2>
          <p className="landing-video__sub">Watch the founder story</p>
        </div>
      </section>

      {/* ═══ 6. PLAYBOOK GRID — EDITORIAL ═══ */}
      <section className="landing-playbooks" id="playbooks-section">
        <h2 className="landing-playbooks__title landing-reveal">Startup Playbooks</h2>
        <div className="landing-playbooks__grid">
          {PLAYBOOKS.map((p, i) => (
            <div key={i} className={`landing-playbook-card landing-reveal ${p.large ? 'landing-playbook-card--lg' : ''}`} style={{ transitionDelay: `${i * 0.1}s` }}>
              <img src={p.img} alt={p.title} className="landing-playbook-card__img" loading="lazy" />
              <div className="landing-playbook-card__overlay">
                <span className="landing-playbook-card__cat">{p.category}</span>
                <h3 className="landing-playbook-card__name">{p.title}</h3>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ 7. COMMUNITY PROOF ═══ */}
      <section className="landing-community" id="community-section">
        <h2 className="landing-community__title landing-reveal">
          A Global Network<br/>of Builders
        </h2>
        <div className="landing-community__stats">
          {STATS.map((s, i) => (
            <div key={i} className="landing-stat landing-reveal" style={{ transitionDelay: `${i * 0.12}s` }}>
              <span className="landing-stat__number">
                <AnimatedNumber
                  target={s.number.replace(/[^0-9]/g, '')}
                  suffix={s.number.replace(/[0-9]/g, '')}
                />
              </span>
              <span className="landing-stat__label">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ 8. FINAL CTA ═══ */}
      <section className="landing-cta" id="cta-section">
        <div className="landing-cta__bg">
          <img src="/landing/cinematic/cta_bg.png" alt="Inspirational silhouette" loading="lazy" />
        </div>
        <div className="landing-cta__blur" />
        <div className="landing-cta__content landing-reveal">
          <h2 className="landing-cta__heading">READY TO<br/>BUILD?</h2>
          <div className="landing-cta__buttons">
            <button onClick={() => setIsAuthModalOpen(true)} className="landing-btn landing-btn--accent" id="cta-join-btn" onMouseMove={handleBtnMouseMove}>
              JOIN NOW
            </button>
            <button onClick={() => handleProtectedNav('/dashboard/explore')} className="landing-btn landing-btn--outline" id="cta-explore-btn" onMouseMove={handleBtnMouseMove}>
              EXPLORE
            </button>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="landing-footer" id="landing-footer">
        <div className="landing-footer__inner">
          <div className="landing-footer__brand">
            <img src="/logo.svg" alt="FoundersKick" className="landing-footer__logo" />
            <span className="landing-footer__brand-text">FOUNDERSKICK</span>
          </div>
          <div className="landing-footer__links">
            <a href="#" className="landing-footer__link">Privacy</a>
            <a href="#" className="landing-footer__link">Terms</a>
            <a href="#" className="landing-footer__link">Support</a>
          </div>
          <div className="landing-footer__copy">
            &copy; {new Date().getFullYear()} FoundersKick. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
