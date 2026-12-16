import { useEffect, useRef, useState } from 'react';

const BLOOM_COLORS = [
  '#FB7185', // Crimson Rose
  '#FBBF24', // Marigold Gold
  '#F472B6', // Lotus Pink
  '#C084FC', // Royal Orchid
  '#34D399', // Fresh Leaf Mint
  '#38BDF8', // Sky Bloom
];

export default function FloralCursor() {
  const [enabled, setEnabled] = useState(false);
  const canvasRef = useRef(null);
  const lotusPosRef = useRef(null);
  const lotusScaleRef = useRef(null);
  const dotRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateSupport = () => {
      setEnabled(finePointer.matches && !reducedMotion.matches);
    };
    updateSupport();

    finePointer.addEventListener?.('change', updateSupport);
    reducedMotion.addEventListener?.('change', updateSupport);
    return () => {
      finePointer.removeEventListener?.('change', updateSupport);
      reducedMotion.removeEventListener?.('change', updateSupport);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    const canvas = canvasRef.current;
    const lotusPos = lotusPosRef.current;
    const lotusScale = lotusScaleRef.current;
    const dot = dotRef.current;
    const labelEl = labelRef.current;
    if (!canvas || !lotusPos || !lotusScale || !dot || !labelEl) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles = [];
    const ribbonPoints = [];
    const shockwaves = [];

    const pointer = {
      x: -200,
      y: -200,
      lastX: -200,
      lastY: -200,
      visible: false,
      mode: 'default',
      label: '',
      pressed: false,
      prevState: '',
      prevLabel: '',
      prevVis: '',
    };

    let rafId = 0;
    let lastSpawnAt = 0;
    let lastDrawTime = performance.now();

    const evaluateTarget = (target) => {
      const el = target instanceof Element ? target : null;
      const isInput = Boolean(el?.closest('input, textarea, select, [contenteditable="true"]'));
      const customLabelEl = el?.closest('[data-cursor]');
      const interactiveEl = el?.closest('a, button, [role="button"], .pv-card-sheen');

      if (isInput) {
        pointer.mode = 'input';
        pointer.label = '';
      } else if (customLabelEl) {
        pointer.mode = 'interactive';
        pointer.label = customLabelEl.getAttribute('data-cursor') || '';
      } else if (interactiveEl) {
        pointer.mode = 'interactive';
        pointer.label = '';
      } else {
        pointer.mode = 'default';
        pointer.label = '';
      }
      return isInput;
    };

    // Zero-delay 1:1 DOM sync without synchronous reflow reads
    const syncCursorDom = () => {
      const { x, y, visible, mode, label, pressed } = pointer;

      lotusPos.style.transform = `translate3d(${x - 24}px, ${y - 24}px, 0)`;
      dot.style.transform = `translate3d(${x - 3.5}px, ${y - 3.5}px, 0) scale(${pressed ? 1.75 : 1})`;

      const labelKey = visible && label ? label : '';
      if (pointer.prevLabel !== labelKey) {
        pointer.prevLabel = labelKey;
        if (labelKey) {
          labelEl.textContent = `✦ ${labelKey}`;
          labelEl.style.opacity = '1';
        } else {
          labelEl.style.opacity = '0';
        }
      }

      if (labelKey) {
        const estWidth = Math.min(220, Math.max(84, labelKey.length * 6.8 + 34));
        const clampedX =
          x + 26 + estWidth > window.innerWidth - 10 ? Math.max(8, x - estWidth - 18) : x + 26;
        const clampedY = y < 34 ? y + 24 : y - 16;
        labelEl.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0)`;
      }

      const visKey = `${visible}_${mode}`;
      if (pointer.prevVis !== visKey) {
        pointer.prevVis = visKey;
        lotusPos.style.opacity = visible ? (mode === 'input' ? '0.2' : '1') : '0';
        dot.style.opacity = visible && mode !== 'input' ? '1' : '0';
      }

      const scale = pressed
        ? 0.8
        : mode === 'interactive'
          ? label
            ? 1.38
            : 1.25
          : mode === 'input'
            ? 0.5
            : 1;
      const stateKey = `${mode}_${scale}`;
      if (pointer.prevState !== stateKey) {
        pointer.prevState = stateKey;
        lotusScale.style.transform = `scale(${scale})`;
        lotusScale.dataset.active = mode === 'interactive' ? 'true' : 'false';
      }
    };

    const spawnPetal = (x, y, vx, vy, size, color, spinSpeed, isBlossom = false) => {
      if (particles.length > 36) particles.shift();
      particles.push({
        x,
        y,
        vx,
        vy,
        size,
        color,
        life: 0,
        maxLife: isBlossom ? 18 : 13 + Math.random() * 7,
        angle: Math.random() * Math.PI * 2,
        spinSpeed,
        isBlossom,
      });
    };

    const drawCanvas = (now) => {
      const dt = Math.min(32, Math.max(1, now - lastDrawTime));
      lastDrawTime = now;
      const dtScale = dt / 16.67;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // 1. Snappy velocity pollen ribbon trail (~130ms quick decay so zero trailing lag)
      while (ribbonPoints.length > 0 && now - ribbonPoints[0].bornAt > 130) {
        ribbonPoints.shift();
      }
      if (ribbonPoints.length >= 2) {
        for (let i = 1; i < ribbonPoints.length; i += 1) {
          const p0 = ribbonPoints[i - 1];
          const p1 = ribbonPoints[i];
          const ageNorm = Math.max(0, 1 - (now - p1.bornAt) / 130);
          const t = i / ribbonPoints.length;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle =
            i % 2 === 0
              ? `rgba(251, 113, 133, ${(0.58 * ageNorm).toFixed(3)})`
              : `rgba(251, 191, 36, ${(0.58 * ageNorm).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, t * 3.8 * ageNorm);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      // 2. Click floral shockwaves
      for (let i = shockwaves.length - 1; i >= 0; i -= 1) {
        const sw = shockwaves[i];
        sw.radius += 3.2 * dtScale;
        const alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
        if (sw.radius >= sw.maxRadius) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(251, 191, 36, ${(alpha * 0.75).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // 3. Zero-lag petal & mini-blossom particles (dt-normalized)
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += dtScale;
        p.x += p.vx * dtScale;
        p.y += p.vy * dtScale;
        p.vy += 0.03 * dtScale;
        p.vx *= 0.94;
        p.angle += p.spinSpeed * dtScale;
        const alpha = Math.max(0, 1 - p.life / p.maxLife);

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = p.color;

        if (p.isBlossom) {
          for (let k = 0; k < 5; k += 1) {
            ctx.rotate((Math.PI * 2) / 5);
            ctx.beginPath();
            ctx.ellipse(0, -p.size * 0.65, p.size * 0.34, p.size * 0.62, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.25, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(p.size * 0.95, -p.size * 0.45, p.size * 0.85, p.size * 0.75, 0, p.size);
          ctx.bezierCurveTo(-p.size * 0.85, p.size * 0.75, -p.size * 0.95, -p.size * 0.45, 0, -p.size);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    const ensureLoop = () => {
      if (!rafId && (particles.length > 0 || ribbonPoints.length > 0 || shockwaves.length > 0)) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    function tick(now) {
      rafId = 0;
      drawCanvas(now);
      if (particles.length > 0 || ribbonPoints.length > 0 || shockwaves.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    const handlePointerMove = (e) => {
      const now = performance.now();
      const samples = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      const latest = samples[samples.length - 1] || e;

      if (!pointer.visible) {
        pointer.lastX = latest.clientX;
        pointer.lastY = latest.clientY;
      }
      pointer.x = latest.clientX;
      pointer.y = latest.clientY;
      pointer.visible = true;

      const isInput = evaluateTarget(e.target);
      syncCursorDom();

      if (!isInput) {
        for (let s = 0; s < samples.length; s += 1) {
          const pt = samples[s];
          const prev = ribbonPoints[ribbonPoints.length - 1];
          if (!prev || Math.hypot(pt.clientX - prev.x, pt.clientY - prev.y) > 3) {
            ribbonPoints.push({ x: pt.clientX, y: pt.clientY, bornAt: now });
            if (ribbonPoints.length > 14) ribbonPoints.shift();
          }
        }

        const dist = Math.hypot(latest.clientX - pointer.lastX, latest.clientY - pointer.lastY);
        if (dist > 6 && now - lastSpawnAt > 12) {
          lastSpawnAt = now;
          const color = BLOOM_COLORS[Math.floor(Math.random() * BLOOM_COLORS.length)];
          const moveAng =
            Math.atan2(latest.clientY - pointer.lastY, latest.clientX - pointer.lastX) +
            (Math.random() - 0.5);
          const speed = 0.25 + Math.random() * 0.7;
          spawnPetal(
            latest.clientX + (Math.random() - 0.5) * 4,
            latest.clientY + (Math.random() - 0.5) * 4,
            Math.cos(moveAng) * -speed,
            Math.sin(moveAng) * -speed + 0.3,
            3.0 + Math.random() * 2.5,
            color,
            (Math.random() - 0.5) * 0.16,
            Math.random() > 0.7
          );
          pointer.lastX = latest.clientX;
          pointer.lastY = latest.clientY;
        }

        // Render immediately on the same pointer frame so petals never lag 1 frame behind
        drawCanvas(now);
        ensureLoop();
      }
    };

    const handlePointerDown = (e) => {
      if (e.button !== 0) return;
      const now = performance.now();
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.pressed = true;
      syncCursorDom();

      const target = e.target instanceof Element ? e.target : null;
      const isInput = Boolean(target?.closest('input, textarea, select'));
      if (!isInput && pointer.visible) {
        shockwaves.push({
          x: e.clientX,
          y: e.clientY,
          radius: 8,
          maxRadius: 38,
        });
        for (let i = 0; i < 8; i += 1) {
          const ang = (i / 8) * Math.PI * 2 + Math.random() * 0.25;
          const spd = 1.8 + Math.random() * 1.4;
          spawnPetal(
            e.clientX,
            e.clientY,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd,
            3.6 + Math.random() * 2.4,
            BLOOM_COLORS[i % BLOOM_COLORS.length],
            (Math.random() - 0.5) * 0.2,
            i % 2 === 0
          );
        }
        drawCanvas(now);
        ensureLoop();
      }
    };

    const handlePointerUp = () => {
      pointer.pressed = false;
      syncCursorDom();
    };

    const handlePointerLeave = () => {
      pointer.visible = false;
      pointer.label = '';
      ribbonPoints.length = 0;
      syncCursorDom();
    };

    const handleScroll = () => {
      if (!pointer.visible || pointer.x < 0 || pointer.y < 0) return;
      evaluateTarget(document.elementFromPoint(pointer.x, pointer.y));
      syncCursorDom();
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { passive: true });
    window.addEventListener('blur', handlePointerLeave, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('blur', handlePointerLeave);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* Zero-delay Canvas2D Ribbon Trail, Click Shockwaves & Mini-Blossom Spray */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[70]"
      />

      {/* Instant 1:1 Sacred Lotus Mandala Cursor Follower */}
      <div
        ref={lotusPosRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-12 h-12 pointer-events-none z-[71] will-change-transform"
        style={{ opacity: 0 }}
      >
        <div
          ref={lotusScaleRef}
          className="w-full h-full transition-transform duration-75 ease-out will-change-transform"
        >
          {/* Outer Rotating 8-Petal Botanical Mandala SVG (zero filter re-raster cost) */}
          <svg viewBox="0 0 48 48" className="w-full h-full pv-cursor-orbit" fill="none">
            <defs>
              <linearGradient id="pvPetalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FB7185" />
                <stop offset="50%" stopColor="#FBBF24" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>
            </defs>

            <circle
              cx="24"
              cy="24"
              r="20.5"
              stroke="url(#pvPetalGrad)"
              strokeWidth="1.2"
              strokeDasharray="3 5"
              strokeOpacity="0.85"
            />

            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
              <g key={deg} transform={`rotate(${deg} 24 24)`}>
                <path
                  d="M24 3.5 C26.2 7.2, 26.2 10, 24 12.2 C21.8 10, 21.8 7.2, 24 3.5 Z"
                  fill={idx % 2 === 0 ? 'rgba(251, 113, 133, 0.78)' : 'rgba(251, 191, 36, 0.78)'}
                  stroke="#FFFFFF"
                  strokeOpacity="0.65"
                  strokeWidth="0.6"
                />
              </g>
            ))}
          </svg>

          {/* Counter-rotating twin golden & emerald pollen sparks */}
          <div className="absolute inset-0 pv-cursor-orbit-reverse">
            <span className="absolute top-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-amber-300" />
            <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-emerald-300" />
          </div>
        </div>
      </div>

      {/* Instant 1:1 Ruby-Gold Stigma Jewel Center */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-[7px] h-[7px] rounded-full bg-gradient-to-br from-rose-500 to-amber-400 ring-2 ring-white/90 pointer-events-none z-[72] will-change-transform"
        style={{ opacity: 0 }}
      />

      {/* Contextual Frosted Blossom Label Pill */}
      <div
        ref={labelRef}
        aria-hidden="true"
        className="fixed top-0 left-0 px-2.5 py-1 rounded-full bg-[#1B0726]/92 text-amber-200 border border-rose-400/50 text-[10px] font-bold tracking-wide shadow-lg pointer-events-none z-[72] whitespace-nowrap transition-opacity duration-75 will-change-transform"
        style={{ opacity: 0 }}
      />
    </>
  );
}
