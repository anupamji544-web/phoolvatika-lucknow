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
  const ringRef = useRef(null);
  const ringVisualRef = useRef(null);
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
    const ring = ringRef.current;
    const ringVisual = ringVisualRef.current;
    const dot = dotRef.current;
    const labelEl = labelRef.current;
    if (!canvas || !ring || !ringVisual || !dot || !labelEl) return undefined;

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
    const pointer = {
      x: -200,
      y: -200,
      lastX: -200,
      lastY: -200,
      visible: false,
      mode: 'default',
      label: '',
      pressed: false,
      prevMode: '',
      prevLabel: '',
      prevVisible: null,
    };

    let rafId = 0;
    let lastSpawnAt = 0;

    // Update DOM positions immediately with zero lerp/CSS-transform delay
    const syncCursorDom = () => {
      const { x, y, visible, mode, label, pressed } = pointer;

      ring.style.transform = `translate3d(${x - 18}px, ${y - 18}px, 0)`;
      dot.style.transform = `translate3d(${x - 3}px, ${y - 3}px, 0) scale(${pressed ? 1.7 : 1})`;

      if (label) {
        labelEl.style.transform = `translate3d(${x + 22}px, ${y - 14}px, 0)`;
      }

      const ringOpacity = visible ? (mode === 'input' ? '0.22' : '1') : '0';
      const dotOpacity = visible && mode !== 'input' ? '1' : '0';
      if (pointer.prevVisible !== `${ringOpacity}_${dotOpacity}`) {
        ring.style.opacity = ringOpacity;
        dot.style.opacity = dotOpacity;
        pointer.prevVisible = `${ringOpacity}_${dotOpacity}`;
      }

      const scale = pressed ? 0.84 : mode === 'interactive' ? (label ? 1.38 : 1.26) : mode === 'input' ? 0.55 : 1;
      const visualState = `${mode}_${scale}`;
      if (pointer.prevMode !== visualState) {
        pointer.prevMode = visualState;
        ringVisual.style.transform = `scale(${scale})`;
        if (mode === 'interactive') {
          ringVisual.style.borderColor = '#FB7185';
          ringVisual.style.backgroundColor = 'rgba(251, 113, 133, 0.14)';
          ringVisual.style.boxShadow = '0 0 14px rgba(251, 113, 133, 0.4)';
        } else {
          ringVisual.style.borderColor = 'var(--pv-scroll-accent, #0EA5E9)';
          ringVisual.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
          ringVisual.style.boxShadow = '0 0 10px var(--pv-scroll-accent, rgba(14, 165, 233, 0.3))';
        }
      }

      const showLabel = visible && Boolean(label);
      const labelKey = showLabel ? label : '';
      if (pointer.prevLabel !== labelKey) {
        pointer.prevLabel = labelKey;
        if (labelKey) {
          labelEl.textContent = labelKey;
          labelEl.style.opacity = '1';
        } else {
          labelEl.style.opacity = '0';
        }
      }
    };

    const spawnPetal = (x, y, vx, vy, size, color, spinSpeed) => {
      if (particles.length > 42) particles.shift();
      particles.push({
        x,
        y,
        vx,
        vy,
        size,
        color,
        alpha: 0.9,
        life: 0,
        maxLife: 24 + Math.random() * 14,
        angle: Math.random() * Math.PI * 2,
        spinSpeed,
      });
    };

    const ensureLoop = () => {
      if (!rafId && particles.length > 0) {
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

      const target = e.target instanceof Element ? e.target : null;
      const isInput = Boolean(target?.closest('input, textarea, select, [contenteditable="true"]'));
      const customLabelEl = target?.closest('[data-cursor]');
      const interactiveEl = target?.closest('a, button, [role="button"], .pv-card-sheen');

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

      syncCursorDom();

      const now = performance.now();
      const dist = Math.hypot(clientX - pointer.lastX, clientY - pointer.lastY);
      if (!isInput && dist > 10 && now - lastSpawnAt > 24) {
        lastSpawnAt = now;
        const color = BLOOM_COLORS[Math.floor(Math.random() * BLOOM_COLORS.length)];
        const angle =
          Math.atan2(clientY - pointer.lastY, clientX - pointer.lastX) + (Math.random() - 0.5);
        const speed = 0.35 + Math.random() * 0.85;
        spawnPetal(
          clientX + (Math.random() - 0.5) * 5,
          clientY + (Math.random() - 0.5) * 5,
          Math.cos(angle) * -speed,
          Math.sin(angle) * -speed + 0.4,
          3.2 + Math.random() * 3.0,
          color,
          (Math.random() - 0.5) * 0.16
        );
        pointer.lastX = clientX;
        pointer.lastY = clientY;
        ensureLoop();
      }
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
        for (let i = 0; i < 6; i += 1) {
          const ang = (i / 6) * Math.PI * 2 + Math.random() * 0.35;
          const spd = 1.4 + Math.random() * 1.4;
          spawnPetal(
            e.clientX,
            e.clientY,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd,
            3.8 + Math.random() * 2.8,
            BLOOM_COLORS[i % BLOOM_COLORS.length],
            (Math.random() - 0.5) * 0.2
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
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.vx *= 0.96;
        p.angle += p.spinSpeed;
        p.alpha = Math.max(0, 1 - p.life / p.maxLife);

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = p.alpha * 0.88;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(p.size * 0.95, -p.size * 0.45, p.size * 0.85, p.size * 0.75, 0, p.size);
        ctx.bezierCurveTo(-p.size * 0.85, p.size * 0.75, -p.size * 0.95, -p.size * 0.45, 0, -p.size);
        ctx.fill();
        ctx.restore();
      }

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* Full-viewport 60fps floral micro-petal trail canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[70]"
      />

      {/* Instant 1:1 outer position wrapper (zero CSS transform lag) */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-9 h-9 pointer-events-none z-[71] transition-opacity duration-100 will-change-transform"
        style={{ opacity: 0 }}
      >
        <div
          ref={ringVisualRef}
          className="w-full h-full rounded-full border-2 transition-[transform,border-color,background-color,box-shadow] duration-150 ease-out"
        >
          <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_6px_#FBBF24]" />
        </div>
      </div>

      {/* Crisp center floral pollen dot (instant 1:1 follow) */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-[#FB7185] ring-2 ring-white/85 pointer-events-none z-[72] transition-opacity duration-100 will-change-transform"
        style={{ opacity: 0 }}
      />

      {/* Contextual action pill anchored 1:1 without transform lag */}
      <div
        ref={labelRef}
        aria-hidden="true"
        className="fixed top-0 left-0 px-2.5 py-1 rounded-full bg-slate-950/90 text-amber-200 border border-amber-300/50 text-[10px] font-bold tracking-wide shadow-lg pointer-events-none z-[72] whitespace-nowrap transition-opacity duration-100 will-change-transform"
        style={{ opacity: 0 }}
      />
    </>
  );
}
