import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthModal from '../components/AuthModal';
import { useAuth } from '../backend/auth/AuthContext';
import './Landing.css';

/* ═══════════════════════════════════════════════════════════════
   CONTENT DATA
   ═══════════════════════════════════════════════════════════════ */
const FOUNDERS = [
  { name: 'Arjun Mehta', tagline: 'Building the future of fintech', img: '/landing/founder1.png' },
  { name: 'Priya Sharma', tagline: 'AI-first product visionary', img: '/landing/founder2.png' },
  { name: 'Kai Tanaka', tagline: 'Zero-to-one growth architect', img: '/landing/founder3.png' },
  { name: 'Ravi Desai', tagline: 'Deep tech × design thinker', img: '/landing/founder4.png' },
  { name: 'Arjun Mehta', tagline: 'Building the future of fintech', img: '/landing/founder1.png' },
  { name: 'Priya Sharma', tagline: 'AI-first product visionary', img: '/landing/founder2.png' },
];

const PLAYBOOKS = [
  { title: 'Growth Hacking 101', category: 'Growth', img: '/landing/playbook_growth.png' },
  { title: 'Technical Architecture', category: 'Tech', img: '/landing/playbook_tech.png' },
  { title: 'Brand Identity Systems', category: 'Branding', img: '/landing/playbook_branding.png' },
  { title: 'Growth Hacking 101', category: 'Growth', img: '/landing/playbook_growth.png' },
  { title: 'Technical Architecture', category: 'Tech', img: '/landing/playbook_tech.png' },
  { title: 'Brand Identity Systems', category: 'Branding', img: '/landing/playbook_branding.png' },
];

const OPPORTUNITIES = [
  { title: 'Summer Hackathon 2026', type: 'Hackathon', desc: 'Build. Ship. Win.' },
  { title: 'AI Co-Founder Match', type: 'Collab', desc: 'Find your technical co-founder' },
  { title: 'YC S26 Prep Cohort', type: 'Accelerator', desc: 'Mock interviews & deck reviews' },
  { title: 'Design Sprint Internship', type: 'Internship', desc: 'Remote · 12 weeks · Paid' },
  { title: 'Startup Weekend Delhi', type: 'Hackathon', desc: '54 hours. One idea. Ship it.' },
];

/* ═══════════════════════════════════════════════════════════════
   HORIZONTAL SCROLL STRIP COMPONENT
   ═══════════════════════════════════════════════════════════════ */
const ContentStrip = ({ title, children }) => {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', checkScroll, { passive: true });
    checkScroll();
    return () => el.removeEventListener('scroll', checkScroll);
  }, [checkScroll]);

  const scroll = (dir) => {
    scrollRef.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  return (
    <div className="landing-strip">
      <div className="landing-strip__header">
        <h2 className="landing-strip__title">{title}</h2>
        <div className="landing-strip__arrows">
          <button
            className={`landing-strip__arrow ${!canScrollLeft ? 'landing-strip__arrow--disabled' : ''}`}
            onClick={() => scroll(-1)}
            aria-label="Scroll left"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
          <button
            className={`landing-strip__arrow ${!canScrollRight ? 'landing-strip__arrow--disabled' : ''}`}
            onClick={() => scroll(1)}
            aria-label="Scroll right"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 6l6 6-6 6"/></svg>
          </button>
        </div>
      </div>
      <div ref={scrollRef} className="landing-strip__scroll">
        {children}
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   LANDING PAGE
   ═══════════════════════════════════════════════════════════════ */
const Landing = () => {
  const navigate = useNavigate();
  const { user, profile, profileLoading } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const heroImageRef = useRef(null);

  // Post-OAuth redirect handling: detect OAuth callback hash and auto-route
  useEffect(() => {
    const hash = window.location.hash;
    const isOAuthCallback = hash && (hash.includes('access_token') || hash.includes('type=recovery'));

    if (isOAuthCallback && user && !profileLoading) {
      if (profile) {
        navigate('/dashboard', { replace: true });
      } else {
        navigate('/setup-profile', { replace: true });
      }
    }
  }, [user, profile, profileLoading, navigate]);

  // Handler: navigate to dashboard if logged in, otherwise open auth modal
  const handleProtectedNav = (path) => {
    if (user && profile) {
      navigate(path);
    } else {
      setIsAuthModalOpen(true);
    }
  };

  // Subtle parallax on hero image
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!heroImageRef.current) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 15;
      const y = (e.clientY / window.innerHeight - 0.5) * 15;
      heroImageRef.current.style.transform = `scale(1.08) translate(${x}px, ${y}px)`;
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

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
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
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
            <button onClick={() => navigate('/dashboard')} className="landing-btn landing-btn--primary" id="nav-dashboard-btn">
              DASHBOARD
            </button>
          ) : (
            <button onClick={() => setIsAuthModalOpen(true)} className="landing-btn landing-btn--outline" id="nav-signin-btn">
              SIGN IN
            </button>
          )}
        </div>
      </nav>

      {/* ─── HERO SECTION (SPLIT LAYOUT) ─── */}
      <section className="landing-hero" id="hero-section">
        <div className="landing-hero__image-side">
          <div className="landing-hero__image-wrapper">
            <img
              ref={heroImageRef}
              src="/landing/hero.png"
              alt="Cinematic founder portrait"
              className="landing-hero__image"
            />
            <div className="landing-hero__image-overlay" />
          </div>
        </div>
        <div className="landing-hero__content-side">
          <div className="landing-hero__content">
            <span className="landing-hero__label">#1 PLATFORM FOR BUILDERS</span>
            <h1 className="landing-hero__heading">FOUNDERS<br/>KICK</h1>
            <p className="landing-hero__subtext">
              Build like a founder. Think like a brand.<br/>Execute like a machine.
            </p>
            <div className="landing-hero__buttons">
              <button
                onClick={() => {
                  document.getElementById('content-strips')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="landing-btn landing-btn--primary"
                id="hero-explore-btn"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                EXPLORE
              </button>
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="landing-btn landing-btn--outline"
                id="hero-join-btn"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
                JOIN COMMUNITY
              </button>
            </div>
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

      {/* ─── CONTENT STRIPS (NETFLIX STYLE) ─── */}
      <div id="content-strips" className="landing-strips">

        {/* Trending Builders */}
        <ContentStrip title="Trending Builders">
          {FOUNDERS.map((f, i) => (
            <div key={i} className="landing-card landing-card--founder landing-reveal" style={{ animationDelay: `${i * 0.08}s` }}>
              <div className="landing-card__image-wrap">
                <img src={f.img} alt={f.name} className="landing-card__image" loading="lazy" />
                <div className="landing-card__gradient" />
              </div>
              <div className="landing-card__info">
                <h3 className="landing-card__name">{f.name}</h3>
                <p className="landing-card__tagline">{f.tagline}</p>
              </div>
            </div>
          ))}
        </ContentStrip>

        {/* Startup Playbooks */}
        <ContentStrip title="Startup Playbooks">
          {PLAYBOOKS.map((p, i) => (
            <div key={i} className="landing-card landing-card--playbook landing-reveal" style={{ animationDelay: `${i * 0.08}s` }}>
              <div className="landing-card__image-wrap">
                <img src={p.img} alt={p.title} className="landing-card__image" loading="lazy" />
                <div className="landing-card__gradient" />
              </div>
              <div className="landing-card__info">
                <span className="landing-card__category">{p.category}</span>
                <h3 className="landing-card__name">{p.title}</h3>
              </div>
            </div>
          ))}
        </ContentStrip>

        {/* Live Opportunities */}
        <ContentStrip title="Live Opportunities">
          {OPPORTUNITIES.map((o, i) => (
            <div key={i} className="landing-card landing-card--opportunity landing-reveal" style={{ animationDelay: `${i * 0.08}s` }}>
              <div className="landing-card__opp-icon">
                {o.type === 'Hackathon' && (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
                )}
                {o.type === 'Collab' && (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>
                )}
                {o.type === 'Accelerator' && (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                )}
                {o.type === 'Internship' && (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>
                )}
              </div>
              <span className="landing-card__opp-type">{o.type}</span>
              <h3 className="landing-card__name">{o.title}</h3>
              <p className="landing-card__tagline">{o.desc}</p>
            </div>
          ))}
        </ContentStrip>
      </div>

      {/* ─── ABOUT STRIP (CINEMATIC TEXT BLOCK) ─── */}
      <section className="landing-about landing-reveal" id="about-section">
        <div className="landing-about__inner">
          <h2 className="landing-about__heading">
            FoundersKick is where builders stop consuming<br/>and start creating.
          </h2>
          <p className="landing-about__body">
            We connect ambitious founders with the tools, people, and playbooks they need to
            go from zero to one. No fluff. No noise. Just execution at scale.
          </p>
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
