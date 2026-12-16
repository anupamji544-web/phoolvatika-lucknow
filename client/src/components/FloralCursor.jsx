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
    const labelEl = labelRef.current;
    if (!canvas || !labelEl) return undefined;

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
      lastSpawnX: -200,
      lastSpawnY: -200,
      visible: false,
      mode: 'default', // 'default' | 'interactive' | 'input'
      label: '',
      pressed: false,
      scale: 1,
      targetScale: 1,
      spinAngle: 0,
      prevLabel: '',
      lastMovePerf: 0,
    };

    let rafId = 0;
    let lastSpawnAt = 0;
    let lastDrawTime = performance.now();

    const spawnPetal = (x, y, vx, vy, size, color, spinSpeed, isBlossom = false) => {
      if (particles.length > 40) particles.shift();
      particles.push({
        x,
        y,
        vx,
        vy,
        size,
        color,
        life: 0,
        maxLife: isBlossom ? 24 : 18 + Math.random() * 10,
        angle: Math.random() * Math.PI * 2,
        spinSpeed,
        isBlossom,
      });
    };

    const syncLabelDom = () => {
      if (pointer.visible && pointer.label) {
        labelEl.style.transform = `translate3d(${pointer.x + 24}px, ${pointer.y - 16}px, 0)`;
        if (pointer.prevLabel !== pointer.label) {
          pointer.prevLabel = pointer.label;
          labelEl.textContent = `✦ ${pointer.label}`;
          labelEl.style.opacity = '1';
        }
      } else if (pointer.prevLabel !== '') {
        pointer.prevLabel = '';
        labelEl.style.opacity = '0';
      }
    };

    // Single unified paint pass: cursor jewel + rotating lotus + ribbon + trailing blossoms
    // Always rendered in lockstep at exact pointer coordinates (0 frame lag between parts)
    const renderFrame = (now) => {
      const dt = Math.min(32, now - lastDrawTime);
      lastDrawTime = now;
      const dtScale = dt / 16.67 || 1;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // 1. Prune and draw silky velocity ribbon anchored strictly to (pointer.x, pointer.y)
      while (ribbonPoints.length > 0 && now - ribbonPoints[0].bornAt > 140) {
        ribbonPoints.shift();
      }
      if (ribbonPoints.length >= 1 && pointer.visible && pointer.mode !== 'input') {
        const pts = [...ribbonPoints, { x: pointer.x, y: pointer.y, bornAt: now }];
        for (let i = 1; i < pts.length; i += 1) {
          const p0 = pts[i - 1];
          const p1 = pts[i];
          const ageAlpha = Math.max(0, 1 - (now - p1.bornAt) / 140);
          const progress = i / pts.length;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle =
            i % 2 === 0
              ? `rgba(251, 113, 133, ${(0.65 * ageAlpha * progress).toFixed(3)})`
              : `rgba(251, 191, 36, ${(0.65 * ageAlpha * progress).toFixed(3)})`;
          ctx.lineWidth = Math.max(1, progress * 3.8 * ageAlpha);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      // 2. Advance & draw click floral ripples
      for (let i = shockwaves.length - 1; i >= 0; i -= 1) {
        const sw = shockwaves[i];
        sw.radius += 2.8 * dtScale;
        const alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
        if (sw.radius >= sw.maxRadius) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(251, 191, 36, ${(alpha * 0.78).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // 3. Advance & draw drifting micro-petals and mini-blossoms trailing from cursor
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += dtScale;
        p.x += p.vx * dtScale;
        p.y += p.vy * dtScale;
        p.vy += 0.025 * dtScale;
        p.vx *= 0.95;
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

      // 4. Draw Unified 8-Petal Lotus Blossom + Twin Pollen Orbs + Center Jewel right at (pointer.x, pointer.y)
      if (pointer.visible) {
        pointer.scale += (pointer.targetScale - pointer.scale) * 0.35;
        pointer.spinAngle = (pointer.spinAngle + 0.015 * dtScale) % (Math.PI * 2);

        const baseRadius = (pointer.mode === 'input' ? 11 : 19.5) * pointer.scale;
        const alpha = pointer.mode === 'input' ? 0.28 : 0.95;

        ctx.save();
        ctx.translate(pointer.x, pointer.y);
        ctx.globalAlpha = alpha;

        // Rotating 8-petal lotus ring
        ctx.save();
        ctx.rotate(pointer.spinAngle);

        // Outer delicate dashed orbit ring
        ctx.beginPath();
        ctx.setLineDash([3, 4]);
        ctx.arc(0, 0, baseRadius, 0, Math.PI * 2);
        ctx.strokeStyle = pointer.mode === 'interactive' ? '#FB7185' : '#38BDF8';
        ctx.lineWidth = pointer.mode === 'interactive' ? 1.5 : 1.15;
        ctx.stroke();
        ctx.setLineDash([]);

        // 8 symmetrical sculpted lotus petals
        const petalInner = baseRadius * 0.56;
        const petalOuter = baseRadius * 0.98;
        const petalSpread = baseRadius * 0.16;
        for (let i = 0; i < 8; i += 1) {
          ctx.save();
          ctx.rotate((i / 8) * Math.PI * 2);
          ctx.beginPath();
          ctx.moveTo(0, -petalOuter);
          ctx.bezierCurveTo(petalSpread, -petalOuter + petalSpread * 1.4, petalSpread, -petalInner - petalSpread, 0, -petalInner);
          ctx.bezierCurveTo(-petalSpread, -petalInner - petalSpread, -petalSpread, -petalOuter + petalSpread * 1.4, 0, -petalOuter);
          ctx.fillStyle =
            i % 2 === 0
              ? pointer.mode === 'interactive'
                ? 'rgba(251, 113, 133, 0.85)'
                : 'rgba(251, 113, 133, 0.7)'
              : 'rgba(251, 191, 36, 0.78)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
          ctx.lineWidth = 0.65;
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();

        // Counter-rotating twin golden & emerald pollen sparks
        if (pointer.mode !== 'input') {
          const revAngle = -pointer.spinAngle * 0.75;
          [0, Math.PI].forEach((offset, idx) => {
            const sx = Math.cos(revAngle + offset) * (baseRadius + 2.5);
            const sy = Math.sin(revAngle + offset) * (baseRadius + 2.5);
            ctx.beginPath();
            ctx.arc(sx, sy, 2.1, 0, Math.PI * 2);
            ctx.fillStyle = idx === 0 ? '#FBBF24' : '#34D399';
            ctx.fill();
          });

          // Crisp center ruby-gold jewel stigma synced on exact pixel
          const jewelSize = pointer.pressed ? 5 : 3.6;
          ctx.beginPath();
          ctx.arc(0, 0, jewelSize, 0, Math.PI * 2);
          ctx.fillStyle = pointer.mode === 'interactive' ? '#F43F5E' : '#FB7185';
          ctx.fill();
          ctx.lineWidth = 1.4;
          ctx.strokeStyle = '#FFFFFF';
          ctx.stroke();
        }

        ctx.restore();
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    function tick(now) {
      rafId = 0;
      renderFrame(now);

      const recentlyMoved = now - pointer.lastMovePerf < 350;
      const hasActiveMotion =
        particles.length > 0 ||
        ribbonPoints.length > 0 ||
        shockwaves.length > 0 ||
        Math.abs(pointer.scale - pointer.targetScale) > 0.01 ||
        recentlyMoved;

      if (pointer.visible && hasActiveMotion) {
        scheduleTick();
      }
    }

    const handlePointerMove = (e) => {
      const now = performance.now();
      const samples = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      const latest = samples[samples.length - 1] || e;

      if (!pointer.visible) {
        pointer.lastSpawnX = latest.clientX;
        pointer.lastSpawnY = latest.clientY;
      }

      pointer.x = latest.clientX;
      pointer.y = latest.clientY;
      pointer.visible = true;
      pointer.lastMovePerf = now;

      const target = e.target instanceof Element ? e.target : null;
      const isInput = Boolean(target?.closest('input, textarea, select, [contenteditable="true"]'));
      const customLabelEl = target?.closest('[data-cursor]');
      const interactiveEl = target?.closest('a, button, [role="button"], .pv-card-sheen');

      if (isInput) {
        pointer.mode = 'input';
        pointer.label = '';
        pointer.targetScale = 0.65;
      } else if (customLabelEl) {
        pointer.mode = 'interactive';
        pointer.label = customLabelEl.getAttribute('data-cursor') || '';
        pointer.targetScale = pointer.pressed ? 0.85 : 1.36;
      } else if (interactiveEl) {
        pointer.mode = 'interactive';
        pointer.label = '';
        pointer.targetScale = pointer.pressed ? 0.85 : 1.24;
      } else {
        pointer.mode = 'default';
        pointer.label = '';
        pointer.targetScale = pointer.pressed ? 0.85 : 1;
      }

      if (!isInput) {
        for (let s = 0; s < samples.length; s += 1) {
          const pt = samples[s];
          const prevRibbon = ribbonPoints[ribbonPoints.length - 1];
          if (!prevRibbon || Math.hypot(pt.clientX - prevRibbon.x, pt.clientY - prevRibbon.y) > 3) {
            ribbonPoints.push({ x: pt.clientX, y: pt.clientY, bornAt: now });
            if (ribbonPoints.length > 16) ribbonPoints.shift();
          }
        }

        const dist = Math.hypot(pointer.x - pointer.lastSpawnX, pointer.y - pointer.lastSpawnY);
        if (dist > 6 && now - lastSpawnAt > 14) {
          lastSpawnAt = now;
          const color = BLOOM_COLORS[Math.floor(Math.random() * BLOOM_COLORS.length)];
          const moveAng =
            Math.atan2(pointer.y - pointer.lastSpawnY, pointer.x - pointer.lastSpawnX) +
            (Math.random() - 0.5);
          const speed = 0.3 + Math.random() * 0.75;
          spawnPetal(
            pointer.x,
            pointer.y,
            Math.cos(moveAng) * -speed,
            Math.sin(moveAng) * -speed + 0.35,
            3.0 + Math.random() * 2.4,
            color,
            (Math.random() - 0.5) * 0.16,
            Math.random() > 0.7
          );
          pointer.lastSpawnX = pointer.x;
          pointer.lastSpawnY = pointer.y;
        }
      }

      syncLabelDom();
      // Draw immediately in pointermove so flower + cursor + trail update in exact same instant
      renderFrame(now);
      scheduleTick();
    };

    const handlePointerDown = (e) => {
      if (e.button !== 0) return;
      const now = performance.now();
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.pressed = true;
      pointer.targetScale = 0.82;
      pointer.lastMovePerf = now;

      const target = e.target instanceof Element ? e.target : null;
      const isInput = Boolean(target?.closest('input, textarea, select'));
      if (!isInput && pointer.visible) {
        shockwaves.push({ x: e.clientX, y: e.clientY, radius: 6, maxRadius: 40 });
        for (let i = 0; i < 8; i += 1) {
          const ang = (i / 8) * Math.PI * 2 + Math.random() * 0.25;
          const spd = 1.5 + Math.random() * 1.4;
          spawnPetal(
            e.clientX,
            e.clientY,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd,
            3.5 + Math.random() * 2.5,
            BLOOM_COLORS[i % BLOOM_COLORS.length],
            (Math.random() - 0.5) * 0.2,
            i % 2 === 0
          );
        }
      }
      renderFrame(now);
      scheduleTick();
    };

    const handlePointerUp = () => {
      pointer.pressed = false;
      pointer.targetScale =
        pointer.mode === 'interactive' ? (pointer.label ? 1.36 : 1.24) : pointer.mode === 'input' ? 0.65 : 1;
      pointer.lastMovePerf = performance.now();
      scheduleTick();
    };

    const handlePointerLeave = () => {
      pointer.visible = false;
      pointer.label = '';
      syncLabelDom();
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };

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
      {/* Single unified HiDPI canvas: Center jewel, rotating lotus blossom, pollen sparks, ribbon & trail */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[72]"
      />

      {/* Contextual Frosted Blossom Label Pill */}
      <div
        ref={labelRef}
        aria-hidden="true"
        className="fixed top-0 left-0 px-2.5 py-1 rounded-full bg-[#1B0726]/92 text-amber-200 border border-rose-400/50 text-[10px] font-bold tracking-wide shadow-lg pointer-events-none z-[73] whitespace-nowrap transition-opacity duration-100 will-change-transform"
        style={{ opacity: 0 }}
      />
    </>
  );
}
