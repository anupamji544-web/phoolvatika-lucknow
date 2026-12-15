import { useEffect, useRef, useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { BrandMark } from './BrandLogo';

const MANDALA_PETALS = Array.from({ length: 12 }, (_, i) => i * 30);
const INNER_PETALS = Array.from({ length: 8 }, (_, i) => i * 45 + 22.5);
const GREETINGS = ['From Every Bloom', 'Crafted in Lucknow', 'Welcome to PhoolVatika'];

export default function OpeningSplash({ onFinish }) {
  const [stage, setStage] = useState(1); // 1 = Diving Sky Leaf, 2 = Mandala + Rippling Pond
  const [curtainsOpen, setCurtainsOpen] = useState(false);
  const [greetingIdx, setGreetingIdx] = useState(0);
  const canvasRef = useRef(null);
  const spawnRippleRef = useRef(null);

  useEffect(() => {
    const tLeaf = setTimeout(() => {
      setStage(2);
      setGreetingIdx(1);
      if (spawnRippleRef.current) spawnRippleRef.current(window.innerWidth / 2, window.innerHeight / 2, 1.6);
    }, 1500);
    const tGreet = setTimeout(() => setGreetingIdx(2), 2900);
    const tOpen = setTimeout(() => setCurtainsOpen(true), 4300);
    const tDone = setTimeout(() => onFinish(), 5050);

    return () => {
      clearTimeout(tLeaf);
      clearTimeout(tGreet);
      clearTimeout(tOpen);
      clearTimeout(tDone);
    };
  }, [onFinish]);

  // Interactive Pond Caustics, Floating Blossoms, Koi & Ripples Canvas (Single Viewport)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId = 0;
    let w = window.innerWidth;
    let h = window.innerHeight;

    const ripples = [];
    const blossoms = Array.from({ length: 16 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00035,
      vy: (Math.random() - 0.5) * 0.00035,
      size: 10 + (i % 4) * 4,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.009,
      kind: i % 3 === 0 ? 'flower' : i % 3 === 1 ? 'redPetal' : 'goldPetal',
    }));

    const koi = [
      { x: 0.2, y: 0.28, angle: 0.4, speed: 0.0009, len: 50, color: '#f97316' },
      { x: 0.78, y: 0.72, angle: -2.2, speed: 0.00075, len: 42, color: '#fb7185' },
    ];

    const causticNodes = Array.from({ length: 24 }, (_, i) => ({
      bx: ((i % 6) + 0.5) / 6,
      by: (Math.floor(i / 6) + 0.5) / 4,
      phase: i * 0.9,
    }));

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener('resize', resize);
    resize();

    function spawnRipple(x, y, power = 1) {
      ripples.push({ x, y, r: 10, maxR: 155 * power, alpha: 0.85 * power });
      for (const b of blossoms) {
        const dx = b.x * w - x;
        const dy = b.y * h - y;
        const d = Math.hypot(dx, dy);
        if (d < 150 && d > 1) {
          b.vx += (dx / d) * 0.0005 * power;
          b.vy += (dy / d) * 0.0005 * power;
        }
      }
    }
    spawnRippleRef.current = spawnRipple;

    function loop(t) {
      ctx.clearRect(0, 0, w, h);

      // Organic water caustic mesh
      const pts = causticNodes.map((n) => ({
        x: (n.bx + Math.sin(t * 0.0011 + n.phase) * 0.065) * w,
        y: (n.by + Math.cos(t * 0.0009 + n.phase * 1.3) * 0.065) * h,
      }));
      ctx.save();
      ctx.strokeStyle = 'rgba(167, 243, 208, 0.22)';
      ctx.lineWidth = 1.5;
      const maxLink = Math.max(w, h) * 0.28;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dist = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (dist < maxLink) {
            ctx.globalAlpha = (1 - dist / maxLink) * 0.4;
            ctx.beginPath();
            const mx = (pts[i].x + pts[j].x) * 0.5 + Math.sin(t * 0.002 + i) * 12;
            const my = (pts[i].y + pts[j].y) * 0.5 + Math.cos(t * 0.002 + j) * 12;
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.quadraticCurveTo(mx, my, pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      // Gentle swimming koi
      for (const k of koi) {
        k.angle += Math.sin(t * 0.001 + k.x * 10) * 0.012;
        k.x = (k.x + Math.cos(k.angle) * k.speed + 1.1) % 1.1;
        k.y = (k.y + Math.sin(k.angle) * k.speed + 1.1) % 1.1;
        ctx.save();
        ctx.translate((k.x - 0.05) * w, (k.y - 0.05) * h);
        ctx.rotate(k.angle);
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = k.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, k.len * 0.42, k.len * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff7ed';
        ctx.beginPath();
        ctx.ellipse(4, 0, k.len * 0.14, k.len * 0.09, 0, 0, Math.PI * 2);
        ctx.fill();
        const tail = Math.sin(t * 0.014) * 6;
        ctx.fillStyle = k.color;
        ctx.beginPath();
        ctx.moveTo(-k.len * 0.36, 0);
        ctx.lineTo(-k.len * 0.6, -8 + tail);
        ctx.lineTo(-k.len * 0.6, 8 + tail);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Floating mogra flowers & petals
      for (const b of blossoms) {
        b.x = (b.x + b.vx + 1) % 1;
        b.y = (b.y + b.vy + 1) % 1;
        b.vx *= 0.992;
        b.vy *= 0.992;
        b.rot += b.vrot;

        ctx.save();
        ctx.translate(b.x * w, b.y * h);
        ctx.rotate(b.rot);
        if (b.kind === 'flower') {
          ctx.fillStyle = '#fffbeb';
          for (let p = 0; p < 5; p++) {
            ctx.rotate((Math.PI * 2) / 5);
            ctx.beginPath();
            ctx.ellipse(0, -b.size * 0.52, b.size * 0.28, b.size * 0.44, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(0, 0, b.size * 0.22, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = b.kind === 'redPetal' ? '#fb7185' : '#fbbf24';
          ctx.beginPath();
          ctx.moveTo(0, -b.size);
          ctx.quadraticCurveTo(b.size * 0.72, 0, 0, b.size);
          ctx.quadraticCurveTo(-b.size * 0.72, 0, 0, -b.size);
          ctx.fill();
        }
        ctx.restore();
      }

      // Interactive water ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 2.8;
        rp.alpha *= 0.962;
        ctx.save();
        ctx.strokeStyle = `rgba(253, 230, 138, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        if (rp.alpha < 0.03 || rp.r > rp.maxR) ripples.splice(i, 1);
      }

      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  let lastMove = 0;
  const handlePointerMove = (e) => {
    const now = performance.now();
    if (now - lastMove > 45 && spawnRippleRef.current) {
      spawnRippleRef.current(e.clientX, e.clientY, 0.9);
      lastMove = now;
    }
  };

  const handlePointerClick = (e) => {
    if (spawnRippleRef.current) {
      spawnRippleRef.current(e.clientX, e.clientY, 1.45);
    }
  };

  const handleSkip = (e) => {
    e.stopPropagation();
    setCurtainsOpen(true);
    setTimeout(() => onFinish(), 650);
  };

  return (
    <div
      onMouseMove={handlePointerMove}
      onClick={handlePointerClick}
      className={`fixed inset-0 z-50 overflow-hidden select-none ${
        curtainsOpen ? 'pointer-events-none' : ''
      }`}
    >
      {/* Twin Split Royal Silk Curtains */}
      <div
        className={`absolute inset-y-0 left-0 w-1/2 bg-gradient-to-br from-[#3B0A18] to-[#5B0E24] border-r border-amber-300/35 shadow-2xl transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] ${
          curtainsOpen ? '-translate-x-full' : 'translate-x-0'
        }`}
      />
      <div
        className={`absolute inset-y-0 right-0 w-1/2 bg-gradient-to-bl from-[#3B0A18] to-[#5B0E24] border-l border-amber-300/35 shadow-2xl transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] ${
          curtainsOpen ? 'translate-x-full' : 'translate-x-0'
        }`}
      />

      {/* Live Pond Caustics, Flowers & Koi Canvas Layer over the Silk Curtains */}
      <canvas
        ref={canvasRef}
        className={`pointer-events-none fixed inset-0 w-full h-full transition-opacity duration-700 ${
          curtainsOpen ? 'opacity-0' : 'opacity-90'
        }`}
      />

      {/* Top Swaying Floral Toran Garland */}
      <div
        className={`absolute top-0 inset-x-0 flex justify-center overflow-hidden pointer-events-none transition-all duration-500 ${
          curtainsOpen ? '-translate-y-16 opacity-0' : 'translate-y-0 opacity-95'
        }`}
      >
        <svg
          viewBox="0 0 600 54"
          className="w-full max-w-2xl h-11 sm:h-14 intro-toran-sway"
          fill="none"
          aria-hidden="true"
        >
          {[0, 150, 300, 450].map((x, idx) => (
            <g key={idx}>
              <path
                d={`M ${x} 0 Q ${x + 75} 42 ${x + 150} 0`}
                stroke="#FDE68A"
                strokeOpacity="0.65"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              {[0.25, 0.5, 0.75].map((t, j) => {
                const cx = x + 150 * t;
                const cy = t === 0.5 ? 21 : 15;
                return (
                  <g key={j}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={t === 0.5 ? 5.5 : 4}
                      fill={j % 2 === 0 ? '#FBBF24' : '#FFF1F2'}
                      fillOpacity="0.92"
                    />
                    {t === 0.5 && (
                      <path
                        d={`M ${cx} ${cy + 5} L ${cx - 3} ${cy + 14} L ${cx + 3} ${cy + 14} Z`}
                        fill="var(--pv-petal, #38BDF8)"
                        fillOpacity="0.85"
                      />
                    )}
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
      </div>

      {/* Skip / Enter Button */}
      <button
        type="button"
        onClick={handleSkip}
        className={`fixed top-14 sm:top-6 right-4 sm:right-6 z-30 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-amber-200/35 text-[11px] font-semibold text-amber-100 backdrop-blur-md inline-flex items-center gap-1 transition ${
          curtainsOpen ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <span>Enter Garden</span>
        <ArrowRight className="w-3 h-3" />
      </button>

      {/* Single-Frame Center Choreography */}
      <div
        className={`relative z-20 h-full flex flex-col items-center justify-center text-white px-5 transition-all duration-500 ${
          curtainsOpen ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}
      >
        {/* Beat 1 (0s–1.5s): Diving Crimson Floral Leaf into Pond */}
        {stage === 1 && (
          <div className="intro-bloom relative flex flex-col items-center justify-center">
            <svg
              viewBox="0 0 360 400"
              className="w-44 h-48 sm:w-56 sm:h-60 drop-shadow-2xl"
            >
              <defs>
                <linearGradient id="splashLeafGrad" x1="15%" y1="8%" x2="86%" y2="92%">
                  <stop offset="0%" stopColor="#f97316" />
                  <stop offset="50%" stopColor="#e11d48" />
                  <stop offset="100%" stopColor="#881337" />
                </linearGradient>
              </defs>
              <path
                d="M178 24 C230 58, 308 118, 322 212 C332 276, 286 334, 212 354 C194 358, 178 352, 168 378 C154 348, 134 356, 108 344 C46 314, 24 238, 48 164 C68 102, 128 54, 178 24 Z"
                fill="url(#splashLeafGrad)"
              />
              <path
                d="M174 36 C172 150, 174 260, 169 362"
                stroke="#fed7aa"
                strokeOpacity="0.35"
                strokeWidth="2.5"
                fill="none"
              />
            </svg>
            <p className="font-serif-display text-2xl sm:text-3xl font-bold text-amber-100 -mt-6 tracking-tight drop-shadow-lg">
              From every bloom
            </p>
          </div>
        )}

        {/* Beat 2 (1.5s–4.3s): Sacred Mandala Bloom + Brand Reveal */}
        {stage === 2 && (
          <>
            <div className="relative w-48 h-48 sm:w-60 sm:h-60 flex items-center justify-center mb-3">
              <span className="intro-ripple absolute w-24 h-24 rounded-full border border-amber-200/50" />
              <span
                className="intro-ripple absolute w-24 h-24 rounded-full border border-white/35"
                style={{ animationDelay: '0.55s' }}
              />

              <svg
                viewBox="0 0 200 200"
                className="intro-mandala-spin absolute inset-0 w-full h-full"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="100"
                  cy="100"
                  r="90"
                  stroke="#FDE68A"
                  strokeOpacity="0.5"
                  strokeWidth="1.3"
                  strokeDasharray="565"
                  className="intro-stroke-draw"
                />
                {MANDALA_PETALS.map((deg) => (
                  <path
                    key={deg}
                    d="M100 12 C110 34, 110 48, 100 58 C90 48, 90 34, 100 12 Z"
                    stroke="#FDE68A"
                    strokeOpacity="0.72"
                    strokeWidth="1.1"
                    fill="#FDE68A"
                    fillOpacity="0.1"
                    transform={`rotate(${deg} 100 100)`}
                  />
                ))}
              </svg>

              <svg
                viewBox="0 0 200 200"
                className="intro-counter-spin absolute inset-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)]"
                fill="none"
                aria-hidden="true"
              >
                {INNER_PETALS.map((deg) => (
                  <path
                    key={deg}
                    d="M100 28 C108 46, 108 58, 100 66 C92 58, 92 46, 100 28 Z"
                    stroke="white"
                    strokeOpacity="0.6"
                    strokeWidth="1.2"
                    fill="var(--pv-petal, #38BDF8)"
                    fillOpacity="0.18"
                    transform={`rotate(${deg} 100 100)`}
                  />
                ))}
              </svg>

              <div className="intro-bloom relative z-10 p-2.5 rounded-3xl bg-white/15 backdrop-blur-md border border-amber-200/45 shadow-2xl">
                <BrandMark className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-2xl" />
              </div>
            </div>

            <div className="intro-fade-up text-center space-y-2 max-w-md">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 border border-amber-200/30 text-[11px] font-bold tracking-[0.18em] uppercase text-amber-200">
                <Sparkles
                  className="w-3.5 h-3.5 text-amber-300 animate-spin"
                  style={{ animationDuration: '4s' }}
                />
                <span>{GREETINGS[greetingIdx]}</span>
              </div>

              <h1 className="font-serif-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white">
                Phool<span className="text-amber-200">Vatika</span>
              </h1>

              <p className="text-xs sm:text-sm text-pink-100/90 font-medium tracking-wide">
                Daily Puja Flowers · Custom Bouquets · Royal Varmalas
              </p>
            </div>
          </>
        )}

        {/* Continuous Progress Bar Across Combined Opening */}
        <div className="mt-6 w-52 sm:w-64 h-1 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-200 via-white to-amber-300"
            style={{ animation: 'introProgress 4.3s linear forwards' }}
          />
        </div>
      </div>
    </div>
  );
}
