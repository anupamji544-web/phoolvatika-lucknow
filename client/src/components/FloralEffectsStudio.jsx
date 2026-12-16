import { useEffect, useRef, useState } from 'react';
import { Sparkles, CheckCircle2, Truck, Flower2, ArrowRight, HeartHandshake } from 'lucide-react';

// 5x7 dot-matrix glyphs for the glowing LED counter
const LED_FONT = {
  '0': [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  '1': [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  '2': [0x0e, 0x11, 0x01, 0x06, 0x08, 0x10, 0x1f],
  '3': [0x1f, 0x02, 0x04, 0x06, 0x01, 0x11, 0x0e],
  '4': [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  '5': [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  '6': [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  '7': [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  '8': [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  '9': [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  ',': [0x00, 0x00, 0x00, 0x00, 0x00, 0x06, 0x04],
  '+': [0x00, 0x04, 0x04, 0x1f, 0x04, 0x04, 0x00],
};

const LED_DIGIT_COLORS = ['#FB7185', '#FBBF24', '#F472B6', '#34D399', '#38BDF8', '#C084FC'];

function LedDotCounter({ baseValue = 1284650 }) {
  const [count, setCount] = useState(baseValue);
  const sectionRef = useRef(null);
  const inViewRef = useRef(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = Boolean(entry?.isIntersecting);
      },
      { threshold: 0.1 }
    );
    obs.observe(el);

    const timer = window.setInterval(() => {
      if (inViewRef.current) {
        setCount((prev) => prev + Math.floor(Math.random() * 5) + 2);
      }
    }, 650);

    return () => {
      obs.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  const chars = `${count.toLocaleString('en-IN')}+`.split('');
  const dotPitch = 6.2;
  const charStep = 36;
  const width = chars.length * charStep;

  return (
    <div ref={sectionRef} className="w-full flex flex-col items-center">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-emerald-300 mb-4">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        live · stems handcrafted fresh in Lucknow
      </div>

      <div className="w-full max-w-4xl overflow-x-auto no-scrollbar flex justify-center px-2">
        <svg
          viewBox={`0 0 ${width} 44`}
          className="w-full max-w-[780px] h-auto min-w-[300px] drop-shadow-[0_0_18px_rgba(244,63,94,0.45)]"
          role="img"
          aria-label={`Live counter: ${count.toLocaleString('en-IN')}+ fresh stems delivered`}
        >
          {chars.map((ch, charIdx) => {
            const rows = LED_FONT[ch] || LED_FONT['0'];
            const fill = LED_DIGIT_COLORS[charIdx % LED_DIGIT_COLORS.length];
            const baseX = charIdx * charStep + 2;
            return rows.map((bits, rowIdx) =>
              [0, 1, 2, 3, 4].map((colIdx) => {
                const active = Boolean(bits & (1 << (4 - colIdx)));
                return (
                  <rect
                    key={`${charIdx}_${rowIdx}_${colIdx}`}
                    x={baseX + colIdx * dotPitch}
                    y={rowIdx * dotPitch}
                    width={4.7}
                    height={4.7}
                    rx={1.4}
                    fill={active ? fill : 'rgba(255,255,255,0.06)'}
                    opacity={active ? 1 : 0.45}
                  />
                );
              })
            );
          })}
        </svg>
      </div>

      <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6 text-center text-xs">
        <div className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
          <span className="text-pink-200/80">avg dispatch </span>
          <span className="font-mono font-bold text-amber-300">45 mins</span>
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
          <span className="text-pink-200/80">freshness </span>
          <span className="font-mono font-bold text-emerald-300">99.9%</span>
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
          <span className="text-pink-200/80">varieties </span>
          <span className="font-mono font-bold text-sky-300">40+ blooms</span>
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
          <span className="text-slate-200">wilted stems </span>
          <span className="font-mono font-bold text-[#FB7185]">0</span>
        </div>
      </div>
    </div>
  );
}

function FloralWaveHorizon({ onJumpToSection, whatsappUrl }) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    const waveColors = [
      '#FB7185', // Crimson Rose
      '#FBBF24', // Marigold Gold
      '#F472B6', // Lotus Pink
      '#34D399', // Fresh Meadow
      '#38BDF8', // Azure Orchid
      '#C084FC', // Royal Violet
    ];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(300, parent.clientWidth * dpr);
      canvas.height = Math.max(180, parent.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const draw = () => {
      rafId = window.requestAnimationFrame(draw);
      const w = canvas.clientWidth || 800;
      const h = canvas.clientHeight || 220;
      ctx.clearRect(0, 0, w, h);

      const t = performance.now() * 0.0014;
      const cols = Math.floor(w / 11);
      const rows = 14;
      const px = pointerRef.current.x * w;
      const py = pointerRef.current.y * h;

      for (let r = 0; r < rows; r += 1) {
        const rowNorm = r / (rows - 1);
        const color = waveColors[r % waveColors.length];
        ctx.fillStyle = color;

        for (let c = 0; c <= cols; c += 1) {
          const xNorm = c / cols;
          const x = xNorm * w;

          // Undulating flowering ribbon pinching gracefully around center & rippling near cursor
          const pinch = 0.25 + 0.75 * Math.pow(Math.abs(xNorm - 0.5) * 2, 1.35);
          const wave =
            Math.sin(xNorm * 8.5 - t * 1.45 + r * 0.42) * 18 * pinch +
            Math.cos(xNorm * 5.2 + t * 0.9 - r * 0.3) * 10;
          let y = h * 0.5 + (rowNorm - 0.5) * (h * 0.68) * pinch + wave;

          if (pointerRef.current.active) {
            const dx = x - px;
            const dy = y - py;
            const dist = Math.hypot(dx, dy);
            if (dist < 110) {
              y += (1 - dist / 110) * Math.sin(t * 5 + dist * 0.05) * 16;
            }
          }

          const size = 2.6 + Math.sin(xNorm * 6 + t + r) * 1.2;
          ctx.globalAlpha = 0.42 + (1 - Math.abs(rowNorm - 0.5)) * 0.52;
          ctx.beginPath();
          ctx.roundRect(x - size * 0.5, y - size * 0.5, size, size, 1.2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };
    draw();

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <div
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: (e.clientX - rect.left) / (rect.width || 1),
          y: (e.clientY - rect.top) / (rect.height || 1),
          active: true,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      className="relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#13071D] via-[#1C0B2B] to-[#0B172B] border border-white/15 shadow-2xl"
    >
      <div className="relative z-10 px-5 sm:px-10 pt-9 sm:pt-12 text-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-amber-300">
          <Sparkles className="w-3.5 h-3.5" />
          Fresh Blooms Daily · Starting ₹59
        </span>
        <h3 className="mt-3 font-serif-display text-2xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
          Send bright blooms,{' '}
          <span className="bg-gradient-to-r from-[#FB7185] via-[#FBBF24] to-[#34D399] bg-clip-text text-transparent">
            zero wilt.
          </span>
        </h3>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onJumpToSection?.('bouquets')}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#F43F5E] via-[#EC4899] to-[#F59E0B] text-white text-xs sm:text-sm font-bold shadow-lg shadow-rose-500/30 hover:scale-105 transition inline-flex items-center gap-1.5"
          >
            Explore Bouquets
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="px-6 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/25 text-xs sm:text-sm font-bold backdrop-blur-md transition inline-flex items-center gap-1.5"
          >
            Book Decoration
          </a>
        </div>
      </div>

      {/* Interactive Flowing Floral Particle Horizon */}
      <div className="relative h-44 sm:h-56 w-full mt-3">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>
    </div>
  );
}

const FARM_SOURCES = [
  { name: 'crimson.roses', rate: '1,240 stems/day', color: '#FB7185' },
  { name: 'morning.genda', rate: '2,800 bunches/day', color: '#FBBF24' },
  { name: 'fragrant.mogra', rate: '960 strings/day', color: '#FDE68A' },
  { name: 'lotus.kamal', rate: '480 blooms/day', color: '#F472B6' },
  { name: 'purple.orchids', rate: '620 spikes/day', color: '#C084FC' },
  { name: 'sage.eucalyptus', rate: '1,100 greens/day', color: '#34D399' },
];

const DELIVERY_TARGETS = [
  { name: 'bouquets.3d', tag: 'crafted < 1 hr', color: '#FB7185' },
  { name: 'puja.6am.pass', tag: 'daily morning · 6 AM', color: '#FBBF24' },
  { name: 'wedding.varmala', tag: 'hand-woven fresh', color: '#F472B6' },
  { name: 'birthday.combos', tag: 'bento cake + blooms', color: '#38BDF8' },
  { name: 'event.mandap', tag: 'full venue floral', color: '#34D399' },
];

const HARVEST_BARS = [
  { label: 'Rose', vals: [55, 72, 88, 94], color: '#FB7185' },
  { label: 'Genda', vals: [68, 84, 76, 98], color: '#FBBF24' },
  { label: 'Mogra', vals: [48, 66, 82, 91], color: '#34D399' },
  { label: 'Orchid', vals: [50, 74, 86, 95], color: '#C084FC' },
  { label: 'Kamal', vals: [44, 68, 79, 90], color: '#F472B6' },
  { label: 'Peony', vals: [58, 76, 89, 96], color: '#38BDF8' },
];

export default function FloralEffectsStudio({ onJumpToSection, whatsappUrl }) {
  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      {/* 1. Infinite Flowering Variety Marquee */}
      <div className="rounded-2xl bg-gradient-to-r from-[#1A0826] via-[#2B0920] to-[#0B2339] border border-pink-400/20 px-4 py-3 overflow-hidden shadow-lg">
        <div className="flex items-center gap-4">
          <span className="shrink-0 text-[10px] sm:text-xs font-mono uppercase tracking-wider text-amber-300 border-r border-white/15 pr-3">
            blooming live
          </span>
          <div className="flex-1 overflow-hidden">
            <div className="pv-marquee flex items-center gap-8 whitespace-nowrap text-xs sm:text-sm font-bold">
              {[
                { text: 'Crimson Velvet Roses', color: 'text-[#FB7185]' },
                { text: '6 AM Genda Puja Pass', color: 'text-amber-300' },
                { text: 'Fragrant Mogra Strands', color: 'text-yellow-200' },
                { text: 'Royal Purple Orchids', color: 'text-purple-300' },
                { text: 'Pink Lotus & Belpatra', color: 'text-[#F472B6]' },
                { text: 'Blush Peony Bouquets', color: 'text-emerald-300' },
                { text: 'Wedding Varmala Pairs', color: 'text-sky-300' },
                { text: 'Crimson Velvet Roses', color: 'text-[#FB7185]' },
                { text: '6 AM Genda Puja Pass', color: 'text-amber-300' },
                { text: 'Fragrant Mogra Strands', color: 'text-yellow-200' },
                { text: 'Royal Purple Orchids', color: 'text-purple-300' },
                { text: 'Pink Lotus & Belpatra', color: 'text-[#F472B6]' },
                { text: 'Blush Peony Bouquets', color: 'text-emerald-300' },
              ].map((item, idx) => (
                <span key={`${item.text}_${idx}`} className={`inline-flex items-center gap-2 ${item.color}`}>
                  <Flower2 className="w-3.5 h-3.5" />
                  {item.text}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Dotted Floral Pipeline Visualizer ("Three stages. Zero wilting.") */}
      <div
        className="rounded-[2rem] p-5 sm:p-8 lg:p-10 text-white border border-white/15 shadow-2xl overflow-hidden relative"
        style={{
          backgroundColor: '#12081F',
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              How every bloom travels
            </p>
            <h2 className="mt-1.5 font-serif-display text-2xl sm:text-4xl font-bold leading-tight">
              Three stages.{' '}
              <span className="bg-gradient-to-r from-[#FB7185] via-[#FBBF24] to-[#34D399] bg-clip-text text-transparent">
                Zero wilting.
              </span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-200 max-w-md">
            From 5 AM Lucknow flower mandis through cooling hydration chambers straight to your puja mandir or celebration.
          </p>
        </div>

        {/* Pipeline Columns + Flowering Dotted Streams */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Column 1: Picked 5 AM */}
          <div className="lg:col-span-4 space-y-2.5">
            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FDA4AF] mb-2">
              01 · Harvested 5 AM
            </p>
            {FARM_SOURCES.map((src) => (
              <div
                key={src.name}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-pink-400/50 transition"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 animate-pulse"
                    style={{ backgroundColor: src.color, boxShadow: `0 0 8px ${src.color}` }}
                  />
                  <span className="font-mono text-xs text-white truncate">{src.name}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-300 shrink-0">{src.rate}</span>
              </div>
            ))}
          </div>

          {/* Column 2: Flowing Animated Particle Streams & Center QA Box */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300 mb-2 self-start lg:self-center">
              02 · Mist-Hydrated Studio
            </p>

            <div className="w-full relative rounded-2xl bg-black/40 border border-amber-300/30 p-3.5 overflow-hidden">
              <svg viewBox="0 0 320 150" className="w-full h-32 block">
                {[
                  { y1: 18, y2: 75, color: '#FB7185', delay: '0s' },
                  { y1: 42, y2: 75, color: '#FBBF24', delay: '0.25s' },
                  { y1: 66, y2: 75, color: '#FDE68A', delay: '0.5s' },
                  { y1: 90, y2: 75, color: '#F472B6', delay: '0.15s' },
                  { y1: 114, y2: 75, color: '#C084FC', delay: '0.4s' },
                  { y1: 136, y2: 75, color: '#34D399', delay: '0.6s' },
                ].map((line, i) => (
                  <g key={i}>
                    <path
                      d={`M 0 ${line.y1} C 75 ${line.y1}, 90 ${line.y2}, 158 ${line.y2}`}
                      fill="none"
                      stroke={line.color}
                      strokeWidth="2.2"
                      strokeDasharray="4 5"
                      className="pv-flow-dash"
                      style={{ animationDelay: line.delay }}
                    />
                    <path
                      d={`M 162 ${line.y2} C 230 ${line.y2}, 245 ${line.y1}, 320 ${line.y1}`}
                      fill="none"
                      stroke={line.color}
                      strokeWidth="2.2"
                      strokeDasharray="4 5"
                      className="pv-flow-dash"
                      style={{ animationDelay: line.delay }}
                    />
                  </g>
                ))}

                {/* Center Floral Chamber Pill */}
                <rect
                  x="110"
                  y="49"
                  width="100"
                  height="52"
                  rx="12"
                  fill="#1E0B33"
                  stroke="#FBBF24"
                  strokeWidth="1.5"
                />
                <text
                  x="160"
                  y="71"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  STUDIO QA
                </text>
                <text
                  x="160"
                  y="87"
                  textAnchor="middle"
                  fill="#6EE7B7"
                  fontSize="8.5"
                  fontFamily="monospace"
                >
                  100% chilled · tied
                </text>
              </svg>

              <div className="mt-2 grid grid-cols-2 gap-2 text-[10px] font-mono">
                <div className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-emerald-300">
                  + chill_mist(4°C)
                </div>
                <div className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-amber-300">
                  + trim_wilted(0)
                </div>
              </div>
            </div>
          </div>

          {/* Column 3: Express Dispatch */}
          <div className="lg:col-span-4 space-y-2.5">
            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-300 mb-2">
              03 · Delivered Fresh
            </p>
            {DELIVERY_TARGETS.map((tgt) => (
              <div
                key={tgt.name}
                className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-emerald-400/50 transition"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: tgt.color, boxShadow: `0 0 8px ${tgt.color}` }}
                  />
                  <span className="font-mono text-xs text-white truncate">{tgt.name}</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-300 shrink-0">{tgt.tag}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 3-Step Animated Order Trace Swimlane (Video 00:06-00:08) */}
        <div className="mt-8 pt-6 border-t border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="font-serif-display text-lg sm:text-2xl font-bold">
              Booked once.{' '}
              <span className="text-[#F472B6]">Guaranteed fresh.</span>
            </h3>
            <span className="text-[11px] font-mono text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              3 quality gates · 1 perfect bouquet
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-rose-400/30 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-[#FDA4AF]">1. Morning Harvest</span>
                <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-[#FECDD3] font-mono text-[10px]">
                  05:15 AM
                </span>
              </div>
              <p className="text-slate-200">
                Stems selected tight-budded at dawn before petals open for longest vase life.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-amber-300/30 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-amber-300">2. Florist Craft & QA</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 font-mono text-[10px]">
                  ✓ verified
                </span>
              </div>
              <p className="text-slate-200">
                Hand-tied Korean wraps, hydration tubes & exact 250g/500g/1kg digital weigh check.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-emerald-400/30 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-emerald-300">3. Chilled Arrival</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 font-mono text-[10px]">
                  <Truck className="w-3 h-3 inline mr-1" />
                  live track
                </span>
              </div>
              <p className="text-slate-200">
                Delivered to 14+ Lucknow localities at 6 AM, 60-min express, or midnight surprise.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Live LED Dot Counter + Bright Flowering Pixel Cards (Video 00:12-00:21) */}
      <div
        className="rounded-[2rem] p-6 sm:p-9 text-white border border-white/15 shadow-2xl space-y-8"
        style={{
          background: 'linear-gradient(145deg, #160720 0%, #0E1730 55%, #160A18 100%)',
        }}
      >
        <LedDotCounter />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Bright Dotted Harvest Frequency Window */}
          <div className="p-5 rounded-2xl bg-black/35 border border-white/15 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-white">Morning Bloom Volume</p>
                <p className="text-xs text-slate-300">
                  Daily peak harvest across Lucknow varieties
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-rose-500/25 border border-rose-400/40 text-[10px] font-mono font-bold text-[#FECDD3]">
                Live Season Peak
              </span>
            </div>

            <div className="grid grid-cols-6 gap-2.5 items-end pt-2 h-32">
              {HARVEST_BARS.map((bar) => (
                <div key={bar.label} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <div className="flex flex-col gap-1 items-center w-full">
                    {bar.vals.map((v, i) => (
                      <span
                        key={i}
                        className="w-full max-w-[30px] h-3.5 rounded-[4px] transition-transform hover:scale-110"
                        style={{
                          backgroundColor: bar.color,
                          opacity: 0.45 + (v / 100) * 0.55,
                          boxShadow: i === 3 ? `0 0 10px ${bar.color}` : 'none',
                        }}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-mono text-slate-300">{bar.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Instant Florist QA Dispatch Alert Card */}
          <div className="p-5 rounded-2xl bg-black/35 border border-white/15 flex flex-col justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-white">Studio alerts that act fast</p>
              <p className="text-xs text-slate-300 mt-0.5">
                Every order & event decor milestone triggers instant studio dispatch & WhatsApp confirmation.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-amber-300/30 font-mono text-xs space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-amber-300 font-bold inline-flex items-center gap-1.5">
                  <HeartHandshake className="w-3.5 h-3.5" />
                  #lucknow-dispatch
                </span>
                <span className="text-emerald-300">active · 06:00 AM</span>
              </div>
              <p className="text-white/90 text-[11px] leading-relaxed">
                Morning Puja Pass batch ready — Genda, Mogra & Rose hydration sleeves verified for Gomti Nagar & Hazratganj.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px]">
                  +142 orders dispatched
                </span>
                <span className="px-2 py-0.5 rounded bg-pink-500/20 text-[#F9A8D4] text-[10px]">
                  WhatsApp alert sent
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Interactive Flowering Particle Wave Horizon (Video 00:30-00:31) */}
      <FloralWaveHorizon onJumpToSection={onJumpToSection} whatsappUrl={whatsappUrl} />
    </section>
  );
}
