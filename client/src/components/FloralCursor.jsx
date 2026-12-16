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

    // 1:1 instant pointer tracking without lerp lag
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
        const labelW = labelEl.offsetWidth || 120;
        const clampedX =
          x + 26 + labelW > window.innerWidth - 10 ? Math.max(8, x - labelW - 18) : x + 26;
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
      if (particles.length > 48) particles.shift();
      particles.push({
        x,
        y,
        vx,
        vy,
        size,
        color,
        life: 0,
        maxLife: isBlossom ? 30 : 22 + Math.random() * 12,
        angle: Math.random() * Math.PI * 2,
        spinSpeed,
        isBlossom,
      });
    };

    const ensureLoop = () => {
      if (!rafId && (particles.length > 0 || ribbonPoints.length > 0 || shockwaves.length > 0)) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e) => {
      const { clientX, clientY } = e;
      if (!pointer.visible) {
        pointer.lastX = clientX;
        pointer.lastY = clientY;
      }
      pointer.x = clientX;
      pointer.y = clientY;
      pointer.visible = true;

      const isInput = evaluateTarget(e.target);

      syncCursorDom();

      const now = performance.now();
      const dist = Math.hypot(clientX - pointer.lastX, clientY - pointer.lastY);

      if (!isInput && dist > 4) {
        ribbonPoints.push({ x: clientX, y: clientY, bornAt: now });
        if (ribbonPoints.length > 18) ribbonPoints.shift();
      }

      if (!isInput && dist > 11 && now - lastSpawnAt > 24) {
        lastSpawnAt = now;
        const color = BLOOM_COLORS[Math.floor(Math.random() * BLOOM_COLORS.length)];
        const moveAng =
          Math.atan2(clientY - pointer.lastY, clientX - pointer.lastX) + (Math.random() - 0.5);
        const speed = 0.35 + Math.random() * 0.9;
        spawnPetal(
          clientX + (Math.random() - 0.5) * 6,
          clientY + (Math.random() - 0.5) * 6,
          Math.cos(moveAng) * -speed,
          Math.sin(moveAng) * -speed + 0.38,
          3.1 + Math.random() * 2.8,
          color,
          (Math.random() - 0.5) * 0.16,
          Math.random() > 0.72
        );
        pointer.lastX = clientX;
        pointer.lastY = clientY;
      }

      ensureLoop();
    };

    const handlePointerDown = (e) => {
      if (e.button !== 0) return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.pressed = true;
      syncCursorDom();

      const target = e.target instanceof Element ? e.target : null;
      const isInput = Boolean(target?.closest('input, textarea, select'));
      if (!isInput && pointer.visible) {
        // Sacred lotus click shockwave + blooming petal burst
        shockwaves.push({
          x: e.clientX,
          y: e.clientY,
          radius: 8,
          maxRadius: 42,
          color: '#FB7185',
        });
        for (let i = 0; i < 8; i += 1) {
          const ang = (i / 8) * Math.PI * 2 + Math.random() * 0.25;
          const spd = 1.6 + Math.random() * 1.4;
          spawnPetal(
            e.clientX,
            e.clientY,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd,
            3.8 + Math.random() * 2.6,
            BLOOM_COLORS[i % BLOOM_COLORS.length],
            (Math.random() - 0.5) * 0.2,
            i % 2 === 0
          );
        }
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
      syncCursorDom();
    };

    function tick() {
      rafId = 0;
      const now = performance.now();
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // 1. Silky velocity pollen ribbon trail (fades rapidly in ~220ms)
      while (ribbonPoints.length > 0 && now - ribbonPoints[0].bornAt > 220) {
        ribbonPoints.shift();
      }
      if (ribbonPoints.length >= 2) {
        for (let i = 1; i < ribbonPoints.length; i += 1) {
          const p0 = ribbonPoints[i - 1];
          const p1 = ribbonPoints[i];
          const ageNorm = 1 - (now - p1.bornAt) / 220;
          const t = i / ribbonPoints.length;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = i % 2 === 0 ? 'rgba(251, 113, 133, 0.55)' : 'rgba(251, 191, 36, 0.55)';
          ctx.lineWidth = Math.max(0.8, t * 4.2 * ageNorm);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      // 2. Click floral shockwaves
      for (let i = shockwaves.length - 1; i >= 0; i -= 1) {
        const sw = shockwaves[i];
        sw.radius += 2.6;
        const alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
        if (sw.radius >= sw.maxRadius) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(251, 191, 36, ${alpha * 0.7})`;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // 3. Blooming petal & mini-flower particles
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.024;
        p.vx *= 0.96;
        p.angle += p.spinSpeed;
        const alpha = Math.max(0, 1 - p.life / p.maxLife);

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = p.color;

        if (p.isBlossom) {
          // 5-petal mini blossom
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
          // Sculpted teardrop petal
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(p.size * 0.95, -p.size * 0.45, p.size * 0.85, p.size * 0.75, 0, p.size);
          ctx.bezierCurveTo(-p.size * 0.85, p.size * 0.75, -p.size * 0.95, -p.size * 0.45, 0, -p.size);
          ctx.fill();
        }
        ctx.restore();
      }

      if (particles.length > 0 || ribbonPoints.length > 0 || shockwaves.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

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
      {/* Canvas2D Ribbon Trail, Click Shockwaves & Mini-Blossom Spray */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[70]"
      />

      {/* Instant 1:1 Sacred Lotus Mandala Cursor Follower */}
      <div
        ref={lotusPosRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-12 h-12 pointer-events-none z-[71] transition-opacity duration-100 will-change-transform"
        style={{ opacity: 0 }}
      >
        <div
          ref={lotusScaleRef}
          className="w-full h-full transition-transform duration-150 ease-out"
        >
          {/* Outer Rotating 8-Petal Botanical Mandala SVG */}
          <svg
            viewBox="0 0 48 48"
            className="w-full h-full pv-cursor-orbit drop-shadow-[0_0_6px_rgba(251,113,133,0.45)]"
            fill="none"
          >
            <defs>
              <linearGradient id="pvPetalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FB7185" />
                <stop offset="50%" stopColor="#FBBF24" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>
            </defs>

            {/* Subtle outer dashed pollen orbit */}
            <circle
              cx="24"
              cy="24"
              r="20.5"
              stroke="url(#pvPetalGrad)"
              strokeWidth="1.2"
              strokeDasharray="3 5"
              strokeOpacity="0.85"
            />

            {/* 8 delicate symmetrical lotus tips around the ring */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
              <g key={deg} transform={`rotate(${deg} 24 24)`}>
                <path
                  d="M24 3.5 C26.2 7.2, 26.2 10, 24 12.2 C21.8 10, 21.8 7.2, 24 3.5 Z"
                  fill={idx % 2 === 0 ? 'rgba(251, 113, 133, 0.72)' : 'rgba(251, 191, 36, 0.72)'}
                  stroke="#FFFFFF"
                  strokeOpacity="0.65"
                  strokeWidth="0.6"
                />
              </g>
            ))}
          </svg>

          {/* Counter-rotating twin golden pollen sparks */}
          <div className="absolute inset-0 pv-cursor-orbit-reverse">
            <span className="absolute top-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_6px_#FBBF24]" />
            <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-emerald-300 shadow-[0_0_6px_#34D399]" />
          </div>
        </div>
      </div>

      {/* Instant 1:1 Ruby-Gold Stigma Jewel Center */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-[7px] h-[7px] rounded-full bg-gradient-to-br from-rose-500 to-amber-400 ring-2 ring-white/90 pointer-events-none z-[72] transition-opacity duration-100 will-change-transform"
        style={{ opacity: 0 }}
      />

      {/* Contextual Frosted Blossom Label Pill */}
      <div
        ref={labelRef}
        aria-hidden="true"
        className="fixed top-0 left-0 px-2.5 py-1 rounded-full bg-[#1B0726]/92 text-amber-200 border border-rose-400/50 text-[10px] font-bold tracking-wide shadow-lg pointer-events-none z-[72] whitespace-nowrap transition-opacity duration-100 will-change-transform"
        style={{ opacity: 0 }}
      />
    </>
  );
}
