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
    const dot = dotRef.current;
    const labelEl = labelRef.current;
    if (!canvas || !ring || !dot || !labelEl) return undefined;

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
      rx: -200,
      ry: -200,
      visible: false,
      mode: 'default', // 'default' | 'interactive' | 'input'
      label: '',
      scale: 1,
      targetScale: 1,
      pressed: false,
    };

    let rafId = 0;
    let lastSpawnAt = 0;

    const spawnPetal = (x, y, vx, vy, size, color, spinSpeed) => {
      if (particles.length > 75) particles.shift();
      particles.push({
        x,
        y,
        vx,
        vy,
        size,
        color,
        alpha: 0.92,
        life: 0,
        maxLife: 28 + Math.random() * 18,
        angle: Math.random() * Math.PI * 2,
        spinSpeed,
      });
    };

    const ensureLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e) => {
      const { clientX, clientY } = e;
      if (!pointer.visible) {
        pointer.rx = clientX;
        pointer.ry = clientY;
        pointer.lastX = clientX;
        pointer.lastY = clientY;
      }
      pointer.x = clientX;
      pointer.y = clientY;
      pointer.visible = true;

      // Inspect element under cursor cleanly
      const target = e.target instanceof Element ? e.target : null;
      const isInput = Boolean(target?.closest('input, textarea, select, [contenteditable="true"]'));
      const customLabelEl = target?.closest('[data-cursor]');
      const interactiveEl = target?.closest('a, button, [role="button"], .pv-card-sheen');

      if (isInput) {
        pointer.mode = 'input';
        pointer.label = '';
        pointer.targetScale = 0.55;
      } else if (customLabelEl) {
        pointer.mode = 'interactive';
        pointer.label = customLabelEl.getAttribute('data-cursor') || '';
        pointer.targetScale = 1.42;
      } else if (interactiveEl) {
        pointer.mode = 'interactive';
        pointer.label = '';
        pointer.targetScale = 1.32;
      } else {
        pointer.mode = 'default';
        pointer.label = '';
        pointer.targetScale = 1;
      }

      // Spawn subtle flowing micro-petal along pointer motion
      const now = performance.now();
      const dist = Math.hypot(clientX - pointer.lastX, clientY - pointer.lastY);
      if (!isInput && dist > 9 && now - lastSpawnAt > 26) {
        lastSpawnAt = now;
        const color = BLOOM_COLORS[Math.floor(Math.random() * BLOOM_COLORS.length)];
        const angle = Math.atan2(clientY - pointer.lastY, clientX - pointer.lastX) + (Math.random() - 0.5) * 1.1;
        const speed = 0.35 + Math.random() * 0.9;
        spawnPetal(
          clientX + (Math.random() - 0.5) * 6,
          clientY + (Math.random() - 0.5) * 6,
          Math.cos(angle) * -speed,
          Math.sin(angle) * -speed + 0.45,
          3.4 + Math.random() * 3.4,
          color,
          (Math.random() - 0.5) * 0.16
        );
        pointer.lastX = clientX;
        pointer.lastY = clientY;
      }

      ensureLoop();
    };

    const handlePointerDown = (e) => {
      if (e.button !== 0) return;
      pointer.pressed = true;
      pointer.targetScale = 0.82;

      const target = e.target instanceof Element ? e.target : null;
      const isInput = Boolean(target?.closest('input, textarea, select'));
      if (!isInput && pointer.visible) {
        // 6-petal radiant click bloom burst
        for (let i = 0; i < 7; i += 1) {
          const ang = (i / 7) * Math.PI * 2 + Math.random() * 0.4;
          const spd = 1.4 + Math.random() * 1.6;
          spawnPetal(
            e.clientX,
            e.clientY,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd,
            4.2 + Math.random() * 3.2,
            BLOOM_COLORS[i % BLOOM_COLORS.length],
            (Math.random() - 0.5) * 0.22
          );
        }
      }
      ensureLoop();
    };

    const handlePointerUp = () => {
      pointer.pressed = false;
      pointer.targetScale = pointer.mode === 'interactive' ? (pointer.label ? 1.42 : 1.32) : pointer.mode === 'input' ? 0.55 : 1;
      ensureLoop();
    };

    const handlePointerLeave = () => {
      pointer.visible = false;
      pointer.label = '';
      ensureLoop();
    };

    function tick() {
      rafId = 0;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Update and render floral micro-petal particles
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025; // gentle float gravity
        p.vx *= 0.97;
        p.angle += p.spinSpeed;
        const progress = p.life / p.maxLife;
        p.alpha = Math.max(0, 1 - progress);

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = p.alpha * 0.85;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        // Sculpted tiny flower petal silhouette
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(p.size * 0.95, -p.size * 0.45, p.size * 0.85, p.size * 0.75, 0, p.size);
        ctx.bezierCurveTo(-p.size * 0.85, p.size * 0.75, -p.size * 0.95, -p.size * 0.45, 0, -p.size);
        ctx.fill();
        ctx.restore();
      }

      // Spring-lerp outer ring toward true pointer coordinates
      pointer.rx += (pointer.x - pointer.rx) * 0.2;
      pointer.ry += (pointer.y - pointer.ry) * 0.2;
      pointer.scale += (pointer.targetScale - pointer.scale) * 0.22;

      const opacity = pointer.visible ? (pointer.mode === 'input' ? 0.25 : 1) : 0;
      ring.style.opacity = String(opacity);
      dot.style.opacity = String(pointer.visible && pointer.mode !== 'input' ? 1 : 0);

      ring.style.transform = `translate3d(${pointer.rx - 18}px, ${pointer.ry - 18}px, 0) scale(${pointer.scale.toFixed(3)})`;
      dot.style.transform = `translate3d(${pointer.x - 3}px, ${pointer.y - 3}px, 0) scale(${pointer.pressed ? 1.8 : 1})`;

      if (pointer.mode === 'interactive') {
        ring.style.borderColor = '#FB7185';
        ring.style.backgroundColor = 'rgba(251, 113, 133, 0.14)';
        ring.style.boxShadow = '0 0 18px rgba(251, 113, 133, 0.45), inset 0 0 8px rgba(251, 191, 36, 0.25)';
      } else {
        ring.style.borderColor = 'var(--pv-scroll-accent, #0EA5E9)';
        ring.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
        ring.style.boxShadow = '0 0 12px var(--pv-scroll-accent, rgba(14, 165, 233, 0.35))';
      }

      if (pointer.visible && pointer.label) {
        labelEl.textContent = pointer.label;
        labelEl.style.opacity = '1';
        labelEl.style.transform = `translate3d(${pointer.rx + 22}px, ${pointer.ry - 14}px, 0) scale(1)`;
      } else {
        labelEl.style.opacity = '0';
        labelEl.style.transform = `translate3d(${pointer.rx + 18}px, ${pointer.ry - 10}px, 0) scale(0.9)`;
      }

      // Stop animation loop automatically once settled & particles clear (0 idle CPU)
      const unsettled =
        particles.length > 0 ||
        Math.abs(pointer.x - pointer.rx) > 0.25 ||
        Math.abs(pointer.y - pointer.ry) > 0.25 ||
        Math.abs(pointer.scale - pointer.targetScale) > 0.01;

      if (unsettled) {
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
      {/* Full-viewport 60fps floral micro-petal canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[70]"
      />

      {/* Spring-lerped luminous magnetic halo ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-9 h-9 rounded-full border-2 pointer-events-none z-[71] backdrop-blur-[1px] transition-[border-color,background-color,box-shadow,opacity] duration-200 will-change-transform"
        style={{ opacity: 0 }}
      >
        <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_6px_#FBBF24]" />
      </div>

      {/* Crisp center floral pollen dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-[#FB7185] ring-2 ring-white/80 pointer-events-none z-[72] transition-opacity duration-150 will-change-transform"
        style={{ opacity: 0 }}
      />

      {/* Contextual action pill when hovering featured cards / 3D items */}
      <div
        ref={labelRef}
        aria-hidden="true"
        className="fixed top-0 left-0 px-2.5 py-1 rounded-full bg-slate-950/90 text-amber-200 border border-amber-300/50 text-[10px] font-bold tracking-wide shadow-lg pointer-events-none z-[72] whitespace-nowrap transition-[opacity,transform] duration-150 will-change-transform"
        style={{ opacity: 0 }}
      />
    </>
  );
}
