import React, { useRef, useEffect, useCallback } from 'react';
import './HeroScroll.css';

// ─── Configuration ─────────────────────────────────────────────
const TOTAL_FRAMES = 41;
const FRAME_PATH = (i) => `/hero/ezgif-frame-${String(i).padStart(3, '0')}.jpg`;

// How many "virtual scroll pixels" the hero consumes before unlocking
const SCROLL_HEIGHT_MULTIPLIER = 3; // 3x viewport height of scroll distance

// Text reveal starts at this % of animation progress (0.85 = last 15%)
const TEXT_REVEAL_START = 0.85;

// Mobile optimization: skip every other frame on small screens
const IS_MOBILE = typeof window !== 'undefined' && window.innerWidth < 768;
const FRAME_STEP = IS_MOBILE ? 2 : 1;
const EFFECTIVE_FRAMES = [];
for (let i = 1; i <= TOTAL_FRAMES; i += FRAME_STEP) {
  EFFECTIVE_FRAMES.push(i);
}

// ─── Easing helper ─────────────────────────────────────────────
// Smooth-step easing to prevent jarring frame jumps
function smoothStep(t) {
  return t * t * (3 - 2 * t);
}

const HeroScroll = ({ onAnimationComplete }) => {
  // Refs for zero-rerender architecture
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const textOverlayRef = useRef(null);
  const scrollIndicatorRef = useRef(null);

  // Animation state (all in refs to avoid rerenders)
  const framesRef = useRef([]); // Image objects
  const loadedCountRef = useRef(0);
  const currentFrameRef = useRef(0);
  const progressRef = useRef(0); // 0..1
  const accumulatedScrollRef = useRef(0);
  const isLockedRef = useRef(true);
  const isCompleteRef = useRef(false);
  const rafIdRef = useRef(null);
  const lastDrawnFrameRef = useRef(-1);
  const targetProgressRef = useRef(0);

  // ─── Frame preloading ──────────────────────────────────────
  const preloadFrames = useCallback(() => {
    const images = new Array(TOTAL_FRAMES + 1); // 1-indexed

    // Priority load: first frame immediately (critical path)
    const firstImg = new Image();
    firstImg.src = FRAME_PATH(1);
    firstImg.onload = () => {
      images[1] = firstImg;
      loadedCountRef.current++;
      // Draw first frame immediately when loaded
      drawFrame(0);
    };

    // Load remaining frames with staggered priority
    // Batch 1: Critical frames (every ~5th for scrub preview)
    const criticalIndices = [];
    const remainingIndices = [];

    for (let i = 2; i <= TOTAL_FRAMES; i++) {
      if (i % 5 === 0 || i === TOTAL_FRAMES) {
        criticalIndices.push(i);
      } else {
        remainingIndices.push(i);
      }
    }

    const loadBatch = (indices, delay) => {
      indices.forEach((i, batchIdx) => {
        setTimeout(() => {
          if (images[i]) return; // already loaded
          const img = new Image();
          img.src = FRAME_PATH(i);
          img.onload = () => {
            images[i] = img;
            loadedCountRef.current++;
          };
        }, delay + batchIdx * 20);
      });
    };

    // Batch 1: Critical keyframes (immediate)
    loadBatch(criticalIndices, 0);
    // Batch 2: Fill remaining frames (slight delay)
    loadBatch(remainingIndices, 200);

    framesRef.current = images;
  }, []);

  // ─── Canvas draw ───────────────────────────────────────────
  const drawFrame = useCallback((frameIndex) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const effectiveIndex = EFFECTIVE_FRAMES[
      Math.min(frameIndex, EFFECTIVE_FRAMES.length - 1)
    ];
    const img = framesRef.current[effectiveIndex];

    // If this exact frame isn't loaded, find the nearest loaded frame
    let drawImg = img;
    if (!drawImg) {
      // Search backward then forward for nearest loaded frame
      for (let delta = 1; delta <= TOTAL_FRAMES; delta++) {
        if (framesRef.current[effectiveIndex - delta]) {
          drawImg = framesRef.current[effectiveIndex - delta];
          break;
        }
        if (framesRef.current[effectiveIndex + delta]) {
          drawImg = framesRef.current[effectiveIndex + delta];
          break;
        }
      }
    }

    if (!drawImg || lastDrawnFrameRef.current === effectiveIndex) return;
    lastDrawnFrameRef.current = effectiveIndex;

    // Cover-fit the image to canvas (maintain aspect ratio, fill fully)
    const imgRatio = drawImg.naturalWidth / drawImg.naturalHeight;
    const canvasRatio = canvas.width / canvas.height;

    let drawW, drawH, drawX, drawY;
    if (imgRatio > canvasRatio) {
      // Image is wider — fit height, crop sides
      drawH = canvas.height;
      drawW = drawH * imgRatio;
      drawX = (canvas.width - drawW) / 2;
      drawY = 0;
    } else {
      // Image is taller — fit width, crop top/bottom
      drawW = canvas.width;
      drawH = drawW / imgRatio;
      drawX = 0;
      drawY = (canvas.height - drawH) / 2;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Blur-to-sharp effect in last 15% of frames
    const progress = progressRef.current;
    if (progress > TEXT_REVEAL_START) {
      const blurProgress = (progress - TEXT_REVEAL_START) / (1 - TEXT_REVEAL_START);
      // Start with slight blur, transition to sharp
      const blurAmount = Math.max(0, 2 - blurProgress * 2);
      ctx.filter = `blur(${blurAmount}px)`;
    } else {
      ctx.filter = 'none';
    }

    ctx.drawImage(drawImg, drawX, drawY, drawW, drawH);
    ctx.filter = 'none'; // reset filter

    // Subtle dark vignette overlay for text readability in final frames
    if (progress > TEXT_REVEAL_START) {
      const vignetteOpacity = ((progress - TEXT_REVEAL_START) / (1 - TEXT_REVEAL_START)) * 0.4;
      const gradient = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, canvas.width * 0.2,
        canvas.width / 2, canvas.height / 2, canvas.width * 0.7
      );
      gradient.addColorStop(0, `rgba(0,0,0,0)`);
      gradient.addColorStop(1, `rgba(0,0,0,${vignetteOpacity})`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }, []);

  // ─── Text overlay update ───────────────────────────────────
  const updateTextOverlay = useCallback((progress) => {
    const overlay = textOverlayRef.current;
    if (!overlay) return;

    if (progress > TEXT_REVEAL_START) {
      const revealProgress = (progress - TEXT_REVEAL_START) / (1 - TEXT_REVEAL_START);
      const easedReveal = smoothStep(revealProgress);

      overlay.style.opacity = easedReveal;
      overlay.style.transform = `translate(-50%, -50%) scale(${0.9 + easedReveal * 0.1})`;
      overlay.style.filter = `blur(${(1 - easedReveal) * 4}px)`;
      overlay.style.pointerEvents = easedReveal > 0.5 ? 'auto' : 'none';
    } else {
      overlay.style.opacity = 0;
      overlay.style.transform = 'translate(-50%, -50%) scale(0.9)';
      overlay.style.filter = 'blur(4px)';
      overlay.style.pointerEvents = 'none';
    }
  }, []);

  // ─── Scroll indicator update ───────────────────────────────
  const updateScrollIndicator = useCallback((progress) => {
    const indicator = scrollIndicatorRef.current;
    if (!indicator) return;

    if (progress > 0.1) {
      indicator.style.opacity = '0';
      indicator.style.transform = 'translateY(20px)';
    } else {
      indicator.style.opacity = '0.6';
      indicator.style.transform = 'translateY(0)';
    }
  }, []);

  // ─── Animation loop (runs via rAF) ─────────────────────────
  const animationLoop = useCallback(() => {
    // Lerp current progress towards target for smoothness
    const current = progressRef.current;
    const target = targetProgressRef.current;
    const diff = target - current;

    if (Math.abs(diff) > 0.001) {
      // Ease towards target with damping
      progressRef.current = current + diff * 0.15;
    } else {
      progressRef.current = target;
    }

    const progress = progressRef.current;

    // Map progress to frame index
    const frameIndex = Math.round(progress * (EFFECTIVE_FRAMES.length - 1));

    if (frameIndex !== currentFrameRef.current) {
      currentFrameRef.current = frameIndex;
      drawFrame(frameIndex);
    }

    // Update overlay elements
    updateTextOverlay(progress);
    updateScrollIndicator(progress);

    rafIdRef.current = requestAnimationFrame(animationLoop);
  }, [drawFrame, updateTextOverlay, updateScrollIndicator]);

  // ─── Scroll handler ────────────────────────────────────────
  const handleWheel = useCallback((e) => {
    if (isCompleteRef.current) return;

    // Prevent default page scroll while animation is active
    e.preventDefault();

    const scrollDelta = e.deltaY;
    const maxScroll = window.innerHeight * SCROLL_HEIGHT_MULTIPLIER;

    accumulatedScrollRef.current = Math.max(
      0,
      Math.min(maxScroll, accumulatedScrollRef.current + scrollDelta)
    );

    const newProgress = accumulatedScrollRef.current / maxScroll;
    targetProgressRef.current = Math.min(1, Math.max(0, newProgress));

    // Check if animation is complete
    if (targetProgressRef.current >= 1 && !isCompleteRef.current) {
      isCompleteRef.current = true;
      isLockedRef.current = false;

      // Unlock body scrolling
      document.body.style.overflow = '';
      document.body.style.height = '';
      document.documentElement.style.overflow = '';

      // Notify parent
      if (onAnimationComplete) {
        onAnimationComplete();
      }
    }
  }, [onAnimationComplete]);

  // ─── Touch handling for mobile ─────────────────────────────
  const touchStartY = useRef(0);

  const handleTouchStart = useCallback((e) => {
    touchStartY.current = e.touches[0].clientY;
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (isCompleteRef.current) return;

    e.preventDefault();

    const currentY = e.touches[0].clientY;
    const delta = (touchStartY.current - currentY) * 2; // Amplify touch movement
    touchStartY.current = currentY;

    const maxScroll = window.innerHeight * SCROLL_HEIGHT_MULTIPLIER;

    accumulatedScrollRef.current = Math.max(
      0,
      Math.min(maxScroll, accumulatedScrollRef.current + delta)
    );

    const newProgress = accumulatedScrollRef.current / maxScroll;
    targetProgressRef.current = Math.min(1, Math.max(0, newProgress));

    if (targetProgressRef.current >= 1 && !isCompleteRef.current) {
      isCompleteRef.current = true;
      isLockedRef.current = false;
      document.body.style.overflow = '';
      document.body.style.height = '';
      document.documentElement.style.overflow = '';
      if (onAnimationComplete) onAnimationComplete();
    }
  }, [onAnimationComplete]);

  // ─── Canvas resize ─────────────────────────────────────────
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2); // Cap at 2x for perf
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;

    // Redraw current frame at new size
    lastDrawnFrameRef.current = -1; // Force redraw
    drawFrame(currentFrameRef.current);
  }, [drawFrame]);

  // ─── Lifecycle ─────────────────────────────────────────────
  useEffect(() => {
    // Lock body scroll
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    // Initialize
    resizeCanvas();
    preloadFrames();

    // Start animation loop
    rafIdRef.current = requestAnimationFrame(animationLoop);

    // Event listeners
    const container = containerRef.current;
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('resize', resizeCanvas);

    if (container) {
      container.addEventListener('touchstart', handleTouchStart, { passive: true });
      container.addEventListener('touchmove', handleTouchMove, { passive: false });
    }

    return () => {
      // Cleanup
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', resizeCanvas);

      if (container) {
        container.removeEventListener('touchstart', handleTouchStart);
        container.removeEventListener('touchmove', handleTouchMove);
      }

      // Ensure body scroll is restored on unmount
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [
    preloadFrames, animationLoop, handleWheel,
    handleTouchStart, handleTouchMove, resizeCanvas,
  ]);

  return (
    <section ref={containerRef} className="hero-scroll" id="hero-scroll-section">
      {/* Canvas for frame rendering */}
      <canvas ref={canvasRef} className="hero-scroll__canvas" />

      {/* Text overlay that fades in on final frames */}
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

      {/* Gradient transition overlay at bottom */}
      <div className="hero-scroll__bottom-fade" />
    </section>
  );
};

export default React.memo(HeroScroll);
