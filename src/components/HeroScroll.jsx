import React, { useRef, useEffect, useCallback } from 'react';
import './HeroScroll.css';

// ─── Configuration ─────────────────────────────────────────────
const TOTAL_FRAMES = 41;
const FRAME_PATH = (i) => `/hero/ezgif-frame-${String(i).padStart(3, '0')}.jpg`;

// 3x viewport of virtual scroll before animation completes
const SCROLL_HEIGHT_MULTIPLIER = 3;

// Text reveal starts at 85% progress (last 15% of animation)
const TEXT_REVEAL_START = 0.85;

// Lerp smoothing — lower = smoother but slower response
const LERP_FACTOR = 0.1;

// ─── Easing helper ─────────────────────────────────────────────
function smoothStep(t) {
  return t * t * (3 - 2 * t);
}

const HeroScroll = ({ onAnimationComplete }) => {
  // DOM refs
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const ctxRef = useRef(null); // cached 2d context
  const textOverlayRef = useRef(null);
  const vignetteRef = useRef(null);
  const scrollIndicatorRef = useRef(null);

  // Animation state — all refs, zero re-renders
  const framesRef = useRef([]); // preloaded Image objects (1-indexed)
  const framesLoadedRef = useRef(false);
  const currentFrameFloat = useRef(0); // lerped float frame (0..TOTAL_FRAMES-1)
  const targetFrameFloat = useRef(0); // target float frame
  const lastDrawnFrame = useRef(-1); // last integer frame drawn to canvas
  const accumulatedScroll = useRef(0);
  const isComplete = useRef(false);
  const rafId = useRef(null);
  const isAnimating = useRef(false); // tracks if rAF loop is actively running

  // Touch state
  const touchStartY = useRef(0);

  // ─── Preload all frames upfront ──────────────────────────────
  const preloadFrames = useCallback(() => {
    const images = new Array(TOTAL_FRAMES + 1); // 1-indexed, slot 0 unused
    let loadedCount = 0;

    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.decoding = 'async';
      img.src = FRAME_PATH(i);
      img.onload = () => {
        loadedCount++;
        // Draw first frame as soon as it loads
        if (i === 1) {
          drawFrame(1);
        }
        if (loadedCount === TOTAL_FRAMES) {
          framesLoadedRef.current = true;
        }
      };
      images[i] = img;
    }

    framesRef.current = images;
  }, []);

  // ─── Draw a single frame to canvas ──────────────────────────
  const drawFrame = useCallback((frameIndex) => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    // Clamp to valid range
    const idx = Math.max(1, Math.min(TOTAL_FRAMES, frameIndex));
    const img = framesRef.current[idx];

    // Only draw if the image is fully decoded
    if (!img || !img.complete || !img.naturalWidth) return;

    // Skip if this exact frame is already on screen
    if (lastDrawnFrame.current === idx) return;
    lastDrawnFrame.current = idx;

    // Cover-fit: maintain aspect ratio, fill entire canvas
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = canvas.width / canvas.height;

    let dw, dh, dx, dy;
    if (imgRatio > canvasRatio) {
      dh = canvas.height;
      dw = dh * imgRatio;
      dx = (canvas.width - dw) / 2;
      dy = 0;
    } else {
      dw = canvas.width;
      dh = dw / imgRatio;
      dx = 0;
      dy = (canvas.height - dh) / 2;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, dx, dy, dw, dh);
  }, []);

  // ─── Update text overlay and vignette via DOM (no React) ────
  const updateOverlays = useCallback((progress) => {
    // Text overlay
    const overlay = textOverlayRef.current;
    if (overlay) {
      if (progress > TEXT_REVEAL_START) {
        const t = (progress - TEXT_REVEAL_START) / (1 - TEXT_REVEAL_START);
        const eased = smoothStep(t);
        overlay.style.opacity = eased;
        overlay.style.transform = `translate(-50%, -50%) scale(${0.9 + eased * 0.1})`;
        overlay.style.filter = `blur(${(1 - eased) * 4}px)`;
        overlay.style.pointerEvents = eased > 0.5 ? 'auto' : 'none';
      } else {
        overlay.style.opacity = 0;
        overlay.style.transform = 'translate(-50%, -50%) scale(0.9)';
        overlay.style.filter = 'blur(4px)';
        overlay.style.pointerEvents = 'none';
      }
    }

    // Vignette overlay (CSS-based, no canvas filter)
    const vignette = vignetteRef.current;
    if (vignette) {
      if (progress > TEXT_REVEAL_START) {
        const t = (progress - TEXT_REVEAL_START) / (1 - TEXT_REVEAL_START);
        vignette.style.opacity = t * 0.45;
      } else {
        vignette.style.opacity = 0;
      }
    }

    // Scroll indicator — fade out after 10% progress
    const indicator = scrollIndicatorRef.current;
    if (indicator) {
      if (progress > 0.1) {
        indicator.style.opacity = '0';
        indicator.style.transform = 'translateX(-50%) translateY(20px)';
      } else {
        indicator.style.opacity = '0.6';
        indicator.style.transform = 'translateX(-50%) translateY(0)';
      }
    }
  }, []);

  // ─── Core animation loop (rAF) ─────────────────────────────
  const tick = useCallback(() => {
    const current = currentFrameFloat.current;
    const target = targetFrameFloat.current;
    const diff = target - current;

    // Lerp towards target — works in both directions
    if (Math.abs(diff) > 0.05) {
      currentFrameFloat.current = current + diff * LERP_FACTOR;
    } else {
      // Snap when close enough to avoid infinite micro-updates
      currentFrameFloat.current = target;
    }

    const floatFrame = currentFrameFloat.current;
    const intFrame = Math.round(floatFrame) + 1; // +1 because frames are 1-indexed
    const progress = floatFrame / (TOTAL_FRAMES - 1);

    // Draw only when the integer frame changes
    if (intFrame !== lastDrawnFrame.current) {
      drawFrame(intFrame);
    }

    // Update DOM overlays every tick for smooth transitions
    updateOverlays(progress);

    // Keep looping if we haven't converged
    if (Math.abs(diff) > 0.01) {
      rafId.current = requestAnimationFrame(tick);
    } else {
      isAnimating.current = false;
    }
  }, [drawFrame, updateOverlays]);

  // Start or continue the animation loop
  const startAnimation = useCallback(() => {
    if (!isAnimating.current) {
      isAnimating.current = true;
      rafId.current = requestAnimationFrame(tick);
    }
  }, [tick]);

  // ─── Scroll → progress → target frame mapping ─────────────
  const updateTarget = useCallback((scrollDelta) => {
    if (isComplete.current) return;

    const maxScroll = window.innerHeight * SCROLL_HEIGHT_MULTIPLIER;

    // Accumulate scroll, clamped [0, maxScroll] — supports both directions
    accumulatedScroll.current = Math.max(
      0,
      Math.min(maxScroll, accumulatedScroll.current + scrollDelta)
    );

    const progress = accumulatedScroll.current / maxScroll; // 0..1
    targetFrameFloat.current = progress * (TOTAL_FRAMES - 1); // 0..40

    // Kick the animation loop
    startAnimation();

    // Check completion
    if (progress >= 1 && !isComplete.current) {
      isComplete.current = true;
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      if (onAnimationComplete) onAnimationComplete();
    }
  }, [onAnimationComplete, startAnimation]);

  // ─── Wheel handler ────────────────────────────────────────────
  const handleWheel = useCallback((e) => {
    if (isComplete.current) return;
    e.preventDefault();
    updateTarget(e.deltaY);
  }, [updateTarget]);

  // ─── Touch handlers (mobile) ──────────────────────────────────
  const handleTouchStart = useCallback((e) => {
    touchStartY.current = e.touches[0].clientY;
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (isComplete.current) return;
    e.preventDefault();
    const currentY = e.touches[0].clientY;
    const delta = (touchStartY.current - currentY) * 2.5; // amplify for natural feel
    touchStartY.current = currentY;
    updateTarget(delta);
  }, [updateTarget]);

  // ─── Canvas sizing ────────────────────────────────────────────
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Cap DPR at 2 for performance
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    // Cache the context
    ctxRef.current = canvas.getContext('2d', {
      alpha: false, // opaque canvas = faster compositing
      desynchronized: true, // hint: allow off-main-thread rendering
    });

    // Force redraw at new size
    lastDrawnFrame.current = -1;
    const currentInt = Math.round(currentFrameFloat.current) + 1;
    drawFrame(currentInt);
  }, [drawFrame]);

  // ─── Lifecycle ─────────────────────────────────────────────────
  useEffect(() => {
    // Lock body scroll while animation is active
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    // Setup canvas
    resizeCanvas();

    // Load frames
    preloadFrames();

    // Event listeners
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('resize', resizeCanvas);

    const container = containerRef.current;
    if (container) {
      container.addEventListener('touchstart', handleTouchStart, { passive: true });
      container.addEventListener('touchmove', handleTouchMove, { passive: false });
    }

    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', resizeCanvas);
      if (container) {
        container.removeEventListener('touchstart', handleTouchStart);
        container.removeEventListener('touchmove', handleTouchMove);
      }
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [preloadFrames, handleWheel, handleTouchStart, handleTouchMove, resizeCanvas]);

  return (
    <section ref={containerRef} className="hero-scroll" id="hero-scroll-section">
      {/* Canvas for frame rendering */}
      <canvas ref={canvasRef} className="hero-scroll__canvas" />

      {/* CSS vignette overlay — cheaper than canvas filter */}
      <div ref={vignetteRef} className="hero-scroll__vignette" />

      {/* Text overlay */}
      <div ref={textOverlayRef} className="hero-scroll__overlay">
        <div className="hero-scroll__overlay-content">
          <span className="hero-scroll__pre-title">WELCOME TO</span>
          <h1 className="hero-scroll__title">FoundersKick</h1>
          <p className="hero-scroll__subtitle">The future starts here.</p>
          <div className="hero-scroll__divider" />
        </div>
      </div>

      {/* Scroll indicator */}
      <div ref={scrollIndicatorRef} className="hero-scroll__indicator">
        <span className="hero-scroll__indicator-text">SCROLL TO EXPLORE</span>
        <div className="hero-scroll__indicator-line" />
        <svg
          className="hero-scroll__indicator-chevron"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>

      {/* Bottom gradient fade */}
      <div className="hero-scroll__bottom-fade" />
    </section>
  );
};

export default React.memo(HeroScroll);
