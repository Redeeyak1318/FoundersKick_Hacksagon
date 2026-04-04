import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthModal from '../components/AuthModal';
import HeroScroll from '../components/HeroScroll';
import { useAuth } from '../backend/auth/AuthContext';

const Landing = () => {
  const visualRef = useRef(null);
  const navigate = useNavigate();
  const { user, profile, profileLoading } = useAuth();

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [heroComplete, setHeroComplete] = useState(false);

  const handleHeroComplete = useCallback(() => {
    setHeroComplete(true);
  }, []);

  // Post-OAuth redirect handling: detect OAuth callback hash and auto-route
  useEffect(() => {
    const hash = window.location.hash;
    const isOAuthCallback = hash && (hash.includes('access_token') || hash.includes('type=recovery'));

    if (isOAuthCallback && user && !profileLoading) {
      // User authenticated via OAuth redirect — route based on profile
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

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!visualRef.current) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 40;
      const y = (e.clientY / window.innerHeight - 0.5) * 40;
      visualRef.current.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="landing-page min-h-screen bg-[#050505] selection:bg-red-600/30 selection:text-white relative overflow-hidden">
      {/* Scroll-driven hero animation */}
      <HeroScroll onAnimationComplete={handleHeroComplete} />

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />

      <div className="scanline"></div>


      <div className="fixed inset-0 dot-pattern opacity-30 pointer-events-none z-0"></div>


      <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-black/50 backdrop-blur-xl px-6 py-4 md:px-12 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <img
            src="/logo.svg"
            alt="FoundersKick Logo"
            className="w-9 h-9 object-contain flex-shrink-0"
          />
          <span className="font-bebas text-2xl tracking-widest text-white">FOUNDERSKICK</span>
        </div>
        <div className="hidden md:flex gap-12 font-mono text-[10px] tracking-[0.3em] uppercase opacity-60">
          <button onClick={() => handleProtectedNav('/dashboard/explore')} className="hover:text-red-500 transition-colors">Explore Startups</button>
          <button onClick={() => handleProtectedNav('/dashboard/explore-network')} className="hover:text-red-500 transition-colors">Network</button>
          <button onClick={() => handleProtectedNav('/dashboard')} className="hover:text-red-500 transition-colors">Community</button>
        </div>
        <div className="flex items-center gap-6">
          {user && profile ? (
            <button
              onClick={() => navigate('/dashboard')}
              className="font-mono text-[10px] px-6 py-2.5 border border-red-500/50 bg-red-600/15 backdrop-blur-sm text-red-300 hover:bg-red-600/25 hover:border-red-500/70 hover:text-red-200 hover:shadow-[0_0_20px_rgba(220,38,38,0.15)] transition-all duration-300 uppercase tracking-widest rounded-sm"
            >
              GO TO DASHBOARD
            </button>
          ) : (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="font-mono text-[10px] px-6 py-2.5 border border-white/25 bg-white/10 backdrop-blur-sm text-white/90 hover:bg-white/15 hover:border-red-500/60 hover:text-red-400 hover:shadow-[0_0_20px_rgba(220,38,38,0.1)] transition-all duration-300 uppercase tracking-widest rounded-sm"
            >
              SIGN IN
            </button>
          )}
        </div>
      </nav>

      <main className="relative z-10">

        <section className="relative min-h-screen flex flex-col items-center justify-center pt-24 px-6">
          <div
            ref={visualRef}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] radial-ui opacity-40 z-0"
          ></div>


          <div className="relative z-10 mb-12">
            <div className="w-64 h-64 md:w-96 md:h-96 rounded-full border border-red-600/20 flex items-center justify-center relative">

              <div className="absolute inset-0 border-t-2 border-red-600/60 rounded-full animate-spin" style={{ animationDuration: '8s' }}></div>
              <div className="absolute inset-4 border-b-2 border-white/10 rounded-full animate-spin" style={{ animationDuration: '12s', animationDirection: 'reverse' }}></div>

              <div className="w-3/4 h-3/4 rounded-full border border-white/5 flex items-center justify-center overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1635776062127-d379bfcba9f8?auto=format&fit=crop&q=80&w=800"
                  alt="Core Visual"
                  className="w-full h-full object-cover grayscale contrast-125 opacity-40 transition-transform duration-700 hover:scale-110"
                />
              </div>


              <div className="absolute -top-12 -right-12 md:-right-24 p-4 border border-white/10 bg-black/60 backdrop-blur-sm hidden sm:block">
                <p className="font-mono text-[9px] text-red-500 mb-1 tracking-widest">CORE STATUS</p>
                <p className="font-bebas text-2xl">100% OPERATIONAL</p>
              </div>

              <div className="absolute -bottom-8 -left-12 md:-left-20 p-4 border border-white/10 bg-black/60 backdrop-blur-sm hidden sm:block">
                <p className="font-mono text-[9px] opacity-40 mb-1 tracking-widest">SYNC RATE</p>
                <p className="font-bebas text-2xl">0.42 MS</p>
              </div>
            </div>
          </div>

          <div className="text-center z-20">
            <h1 className="font-bebas text-7xl md:text-[14rem] leading-[0.85] tracking-tighter mb-4 flex flex-col">
              <span className="inline-block">CONNECT.</span>
              <span className="inline-block text-red-600">COMMIT.</span>
              <span className="inline-block">COLLABORATE.</span>
            </h1>
            <p className="font-mono text-[10px] md:text-sm tracking-[0.5em] uppercase opacity-50 max-w-2xl mx-auto mt-8 mb-12 px-4">
              The premier intelligence engine for the next generation of founders. Realize the impossible.
            </p>
          </div>


          <div className="flex flex-col items-center gap-12 mt-4">
            <a
              href="#features"
              id="cta-initiate-link"
              className="group relative inline-flex items-center justify-center p-0.5 overflow-hidden text-sm font-medium text-white rounded-full bg-gradient-to-br from-red-600 to-red-900"
            >
              <span className="relative px-12 py-4 transition-all ease-in duration-75 bg-black rounded-full group-hover:bg-opacity-0">
                <span className="font-mono tracking-[0.4em] uppercase">Initiate Deployment</span>
              </span>
            </a>

            <div className="flex flex-col items-center gap-4 opacity-30 hover:opacity-100 transition-opacity">
              <span className="font-mono text-[10px] tracking-widest uppercase">Scroll to navigate</span>
              <div className="w-[1px] h-24 bg-gradient-to-b from-white to-transparent"></div>
            </div>
          </div>
        </section>


        <section id="features" className="py-32 px-6 md:px-12 relative">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

              <div className="lg:col-span-5 border-t border-l border-white/10 p-8 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 font-mono text-[10px] opacity-20">MOD-01</div>
                <h3 className="font-bebas text-5xl mb-6 group-hover:text-red-500 transition-colors">NEURAL MATCHING</h3>
                <p className="font-mono text-xs leading-relaxed opacity-40 uppercase tracking-widest mb-12">
                  Advanced algorithmic pairing engine connects verified visionaries with specialized execution specialists based on stack compatibility and psychological alignment.
                </p>
                <div className="h-48 w-full bg-white/5 border border-white/5 flex items-center justify-center overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800"
                    alt="Neural Matching"
                    className="w-full h-full object-cover opacity-20 group-hover:opacity-50 transition-opacity grayscale"
                  />
                </div>
              </div>


              <div className="lg:col-span-7 lg:mt-32 border-b border-r border-red-600/20 p-8 relative overflow-hidden group bg-gradient-to-br from-red-600/[0.02] to-transparent">
                <div className="absolute top-0 left-0 p-4 font-mono text-[10px] text-red-600">CRITICAL DATA</div>
                <div className="flex flex-col md:flex-row gap-12 items-end">
                  <div className="flex-1">
                    <h3 className="font-bebas text-6xl md:text-8xl mb-6 leading-tight">
                      AUTONOMOUS <br /> CO-FOUNDER
                    </h3>
                    <p className="font-mono text-xs leading-relaxed opacity-40 uppercase tracking-[0.2em]">
                      Switch to AI-Mode for instantaneous prototyping, legal drafting, and market analysis. Your project never sleeps.
                    </p>
                  </div>
                  <div className="w-full md:w-64 h-64 border border-white/10 flex items-center justify-center">

                    <svg className="w-24 h-24 text-red-600/50 group-hover:scale-110 group-hover:text-red-600 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                      <rect x="4" y="4" width="16" height="16" rx="2" />
                      <rect x="9" y="9" width="6" height="6" />
                      <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>


        <section className="py-32 bg-[#0a0a0a] border-y border-white/5">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 text-center">
              {[
                { value: '12.4K', label: 'ACTIVE PROTOCOLS', borderColor: 'border-red-600/20', innerBorder: 'border border-red-600' },
                { value: '$840M', label: 'FUNDING VELOCITY', borderColor: 'border-white/5', innerBorder: 'border-t-2 border-white/20', spinning: true },
                { value: '94%', label: 'SUCCESS RATIO', borderColor: 'border-white/5', innerBorder: 'border-l-2 border-red-600/60' },
                { value: '0.2S', label: 'MATCHING LATENCY', borderColor: 'border-red-600/20', innerBorder: 'border border-white/10' },
              ].map((stat, i) => (
                <div key={i} className="relative flex flex-col items-center">
                  <div className={`w-32 h-32 rounded-full border-2 ${stat.borderColor} flex items-center justify-center mb-6`}>
                    <div className={`w-24 h-24 rounded-full ${stat.innerBorder} flex items-center justify-center ${stat.spinning ? 'animate-spin' : ''}`}
                      style={stat.spinning ? { animationDuration: '4s' } : undefined}
                    >
                      {!stat.spinning && <span className="font-bebas text-4xl">{stat.value}</span>}
                    </div>
                    {stat.spinning && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="font-bebas text-4xl">{stat.value}</span>
                      </div>
                    )}
                  </div>
                  <p className="font-mono text-[10px] tracking-widest opacity-40">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>


        <section id="editorial" className="py-40 px-6">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <div className="relative group">
              <div className="absolute -inset-4 border border-white/5 group-hover:border-red-600/20 transition-colors duration-700"></div>
              <img
                src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=1200"
                alt="Beyond the Ordinary"
                className="w-full aspect-[4/5] object-cover grayscale contrast-125"
              />
              <div className="absolute bottom-8 left-8 right-8 p-6 bg-black/80 backdrop-blur-md border border-white/10">
                <p className="font-mono text-[10px] text-red-500 mb-2">INTEL LOG: 091-B</p>
                <p className="font-bebas text-3xl mb-4">THE FUTURE IS NOT FOUND. IT IS ENGINEERED.</p>
                <p className="font-mono text-[9px] opacity-40 tracking-widest uppercase">Global Founders Collective // Q4 2024</p>
              </div>
            </div>
            <div>
              <h2 className="font-bebas text-8xl mb-8">
                BEYOND THE <br />
                <span className="text-red-600">ORDINARY</span>
              </h2>
              <div className="space-y-8 font-mono text-xs uppercase tracking-[0.2em] leading-loose opacity-60">
                <p>FoundersKick was born from the wreckage of inefficient startup ecosystems. We realized that human capital is the only finite resource left in the digital age.</p>
                <p>By integrating neural matching with autonomous intelligence layers, we eliminate the friction between concept and execution. We are not just a platform. We are the system.</p>
              </div>
              <div className="mt-16 flex items-center gap-8">
                <button className="w-16 h-16 rounded-full border border-red-600 flex items-center justify-center hover:bg-red-600 hover:text-black transition-all group">
                  <svg className="w-5 h-5 ml-1" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </button>
                <span className="font-mono text-[10px] tracking-[0.4em] uppercase">Watch Manifesto</span>
              </div>
            </div>
          </div>
        </section>


        <section id="cta" className="py-40 bg-red-600 text-black">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <p className="font-mono text-xs font-bold tracking-[0.6em] uppercase mb-8">SYSTEM READY FOR DEPLOYMENT</p>
            <h2 className="font-bebas text-[10vw] leading-none mb-12 tracking-tighter">READY TO ASCEND?</h2>
            <div className="flex flex-wrap justify-center gap-6">
              <a
                href="#"
                id="cta-bottom-access-link"
                className="px-12 py-5 bg-black text-white font-mono text-xs tracking-widest uppercase hover:scale-105 transition-transform"
              >
                Get Access Now
              </a>
              <a
                href="#"
                id="cta-bottom-demo-link"
                className="px-12 py-5 border border-black text-black font-mono text-xs tracking-widest uppercase hover:bg-black hover:text-white transition-all"
              >
                Request Demo
              </a>
            </div>
          </div>
        </section>
      </main>


      <footer className="py-12 border-t border-white/5 bg-black px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 opacity-40">
          <div className="font-mono text-[9px] tracking-widest uppercase">
            &copy; {new Date().getFullYear()} FoundersKick Intelligence. All Rights Reserved.
          </div>
          <div className="flex gap-8 font-mono text-[9px] tracking-widest uppercase">
            <a href="#" className="hover:text-red-500">Privacy Protocol</a>
            <a href="#" className="hover:text-red-500">Terms of Engagement</a>
            <a href="#" className="hover:text-red-500">Neural Support</a>
          </div>
          <div className="flex gap-4">

            <svg className="w-5 h-5 cursor-pointer hover:text-red-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
            </svg>

            <svg className="w-5 h-5 cursor-pointer hover:text-red-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
            </svg>

            <svg className="w-5 h-5 cursor-pointer hover:text-red-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" />
              <circle cx="4" cy="4" r="2" />
            </svg>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
