import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const THEME_SCROLL_PALETTES = {
  blue: [
    { bg: '#EFF8FF', accent: '#0EA5E9', glow1: 'rgba(14, 165, 233, 0.22)', glow2: 'rgba(56, 189, 248, 0.16)' },
    { bg: '#E0F7FA', accent: '#06B6D4', glow1: 'rgba(6, 182, 212, 0.24)', glow2: 'rgba(14, 165, 233, 0.18)' },
    { bg: '#EFEAFE', accent: '#8B5CF6', glow1: 'rgba(139, 92, 246, 0.22)', glow2: 'rgba(59, 130, 246, 0.16)' },
    { bg: '#FCEFF7', accent: '#EC4899', glow1: 'rgba(236, 72, 153, 0.2)', glow2: 'rgba(168, 85, 247, 0.15)' },
    { bg: '#FFF7E0', accent: '#F59E0B', glow1: 'rgba(245, 158, 11, 0.22)', glow2: 'rgba(244, 63, 94, 0.14)' },
  ],
  rose: [
    { bg: '#FFF7F8', accent: '#E11D48', glow1: 'rgba(244, 63, 94, 0.18)', glow2: 'rgba(236, 72, 153, 0.14)' },
    { bg: '#FFF0E8', accent: '#F97316', glow1: 'rgba(249, 115, 22, 0.18)', glow2: 'rgba(244, 63, 94, 0.14)' },
    { bg: '#F7EFFE', accent: '#9333EA', glow1: 'rgba(147, 51, 234, 0.18)', glow2: 'rgba(236, 72, 153, 0.14)' },
    { bg: '#ECFCF6', accent: '#10B981', glow1: 'rgba(16, 185, 129, 0.18)', glow2: 'rgba(244, 63, 94, 0.12)' },
    { bg: '#FFF9DF', accent: '#D97706', glow1: 'rgba(245, 158, 11, 0.2)', glow2: 'rgba(225, 29, 72, 0.14)' },
  ],
  'dark-velvet': [
    { bg: '#12060A', accent: '#F43F5E', glow1: 'rgba(244, 63, 94, 0.24)', glow2: 'rgba(225, 29, 72, 0.16)' },
    { bg: '#17081C', accent: '#C084FC', glow1: 'rgba(192, 132, 252, 0.24)', glow2: 'rgba(244, 63, 94, 0.16)' },
    { bg: '#0B1324', accent: '#38BDF8', glow1: 'rgba(56, 189, 248, 0.22)', glow2: 'rgba(168, 85, 247, 0.16)' },
    { bg: '#091B18', accent: '#34D399', glow1: 'rgba(52, 211, 153, 0.22)', glow2: 'rgba(251, 113, 133, 0.14)' },
    { bg: '#1D0F07', accent: '#FBBF24', glow1: 'rgba(251, 191, 36, 0.24)', glow2: 'rgba(244, 63, 94, 0.16)' },
  ],
  dark: [
    { bg: '#081526', accent: '#38BDF8', glow1: 'rgba(56, 189, 248, 0.24)', glow2: 'rgba(14, 165, 233, 0.16)' },
    { bg: '#071F28', accent: '#2DD4BF', glow1: 'rgba(45, 212, 191, 0.24)', glow2: 'rgba(56, 189, 248, 0.16)' },
    { bg: '#140E2A', accent: '#A78BFA', glow1: 'rgba(167, 139, 250, 0.24)', glow2: 'rgba(56, 189, 248, 0.16)' },
    { bg: '#1E0C1C', accent: '#F472B6', glow1: 'rgba(244, 114, 182, 0.24)', glow2: 'rgba(139, 92, 246, 0.16)' },
    { bg: '#081F19', accent: '#34D399', glow1: 'rgba(52, 211, 153, 0.24)', glow2: 'rgba(251, 191, 36, 0.14)' },
  ],
  emerald: [
    { bg: '#F7F6F2', accent: '#059669', glow1: 'rgba(16, 185, 129, 0.18)', glow2: 'rgba(5, 150, 105, 0.12)' },
    { bg: '#E8FBF3', accent: '#0D9488', glow1: 'rgba(13, 148, 136, 0.2)', glow2: 'rgba(52, 211, 153, 0.15)' },
    { bg: '#EEF8FF', accent: '#0284C7', glow1: 'rgba(2, 132, 199, 0.18)', glow2: 'rgba(16, 185, 129, 0.14)' },
    { bg: '#F6F0FF', accent: '#7C3AED', glow1: 'rgba(124, 58, 237, 0.16)', glow2: 'rgba(16, 185, 129, 0.13)' },
    { bg: '#FEF9E7', accent: '#D97706', glow1: 'rgba(217, 119, 6, 0.2)', glow2: 'rgba(16, 185, 129, 0.14)' },
  ],
};

function parseHexRgb(hex) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function parseRgba(rgbaStr) {
  const match = rgbaStr.match(/[\d.]+/g);
  if (!match || match.length < 4) return [0, 0, 0, 0.18];
  return [Number(match[0]), Number(match[1]), Number(match[2]), Number(match[3])];
}

function lerpHex(hexA, hexB, t) {
  const [r1, g1, b1] = parseHexRgb(hexA);
  const [r2, g2, b2] = parseHexRgb(hexB);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

function lerpRgba(rgbaA, rgbaB, t) {
  const [r1, g1, b1, a1] = parseRgba(rgbaA);
  const [r2, g2, b2, a2] = parseRgba(rgbaB);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  const a = (a1 + (a2 - a1) * t).toFixed(3);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export default function ScrollColorEngine({ theme = 'blue' }) {
  const barRef = useRef(null);
  const washTopRef = useRef(null);
  const washBottomRef = useRef(null);
  const [showTopBtn, setShowTopBtn] = useState(false);

  // Initialize Lenis smooth momentum scrolling once on mount
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.35,
    });
    window.__pvLenis = lenis;

    lenis.on('scroll', () => {
      window.dispatchEvent(new CustomEvent('pv-lenis-scroll'));
    });

    let lenisRaf = 0;
    const raf = (time) => {
      lenis.raf(time);
      lenisRaf = window.requestAnimationFrame(raf);
    };
    lenisRaf = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(lenisRaf);
      lenis.destroy();
      if (window.__pvLenis === lenis) {
        delete window.__pvLenis;
      }
    };
  }, []);

  useEffect(() => {
    const palette = THEME_SCROLL_PALETTES[theme] || THEME_SCROLL_PALETTES.blue;
    let rafId = 0;

    const applyScrollColors = () => {
      rafId = 0;
      const docEl = document.documentElement;
      const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const shouldShow = window.scrollY > 450;
      setShowTopBtn((prev) => (prev === shouldShow ? prev : shouldShow));

      const maxIdx = palette.length - 1;
      const scaled = progress * maxIdx;
      const idx = Math.min(maxIdx - 1, Math.floor(scaled));
      const localT = scaled - idx;

      const fromStop = palette[idx];
      const toStop = palette[idx + 1] || fromStop;

      const bgColor = lerpHex(fromStop.bg, toStop.bg, localT);
      const accentColor = lerpHex(fromStop.accent, toStop.accent, localT);
      const glow1 = lerpRgba(fromStop.glow1, toStop.glow1, localT);
      const glow2 = lerpRgba(fromStop.glow2, toStop.glow2, localT);

      docEl.style.setProperty('--pv-scroll-bg', bgColor);
      docEl.style.setProperty('--pv-scroll-accent', accentColor);
      docEl.style.setProperty('--pv-petal', accentColor);
      docEl.style.setProperty('--pv-scroll-glow-1', glow1);
      docEl.style.setProperty('--pv-scroll-glow-2', glow2);

      if (barRef.current) {
        barRef.current.style.width = `${Math.max(4, progress * 100).toFixed(1)}%`;
        barRef.current.style.background = `linear-gradient(90deg, ${palette[0].accent}, ${accentColor})`;
        barRef.current.style.boxShadow = `0 0 12px ${accentColor}`;
      }
      if (washTopRef.current) {
        washTopRef.current.style.background = `radial-gradient(circle at 18% 22%, ${glow1}, transparent 60%)`;
      }
      if (washBottomRef.current) {
        washBottomRef.current.style.background = `radial-gradient(circle at 84% 78%, ${glow2}, transparent 62%)`;
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyScrollColors);
      }
    };

    applyScrollColors();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('pv-lenis-scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('pv-lenis-scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [theme]);

  return (
    <>
      {/* Chromatic top scroll progress bar that shifts hue as client scrolls */}
      <div className="fixed top-0 left-0 right-0 h-[3px] z-[60] pointer-events-none bg-transparent">
        <div
          ref={barRef}
          className="h-full rounded-r-full transition-[width] duration-75 ease-out"
          style={{ width: '4%' }}
        />
      </div>

      {/* Ambient full-viewport chromatic aura layers */}
      <div
        ref={washTopRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-0 transition-colors duration-300"
      />
      <div
        ref={washBottomRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-0 transition-colors duration-300"
      />

      {showTopBtn && (
        <button
          type="button"
          onClick={() => {
            if (window.__pvLenis) window.__pvLenis.scrollTo(0);
            else window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          aria-label="Scroll back to top"
          title="Back to top"
          className="hidden sm:inline-flex fixed bottom-40 right-4 lg:bottom-22 lg:right-6 z-30 w-10 h-10 rounded-full bg-[#3B0A18] text-white border border-white/25 shadow-lg items-center justify-center hover:scale-110 active:scale-95 transition-all"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </>
  );
}
