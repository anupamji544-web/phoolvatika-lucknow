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
    if (!enabled) {
      document.documentElement.classList.remove('pv-has-floral-cursor');
      return undefined;
    }

    const canvas = canvasRef.current;
    const labelEl = labelRef.current;
    if (!canvas || !labelEl) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    document.documentElement.classList.add('pv-has-floral-cursor');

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
      if (particles.length > 36) particles.shift();
      particles.push({
        x,
        y,
        vx,
        vy,
        size,
        color,
        life: 0,
        maxLife: isBlossom ? 22 : 16 + Math.random() * 10,
        angle: Math.random() * Math.PI * 2,
        spinSpeed,
        isBlossom,
      });
    };

    const syncLabelDom = () => {
      if (pointer.visible && pointer.label && pointer.mode !== 'input') {
        labelEl.style.transform = `translate3d(${pointer.x + 26}px, ${pointer.y + 8}px, 0)`;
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

    // Single unified cursor + blooming lotus render pass (replaces OS arrow with combined Floral Pointer)
    const renderFrame = (now) => {
      const dt = Math.min(32, now - lastDrawTime);
      lastDrawTime = now;
      const dtScale = dt / 16.67 || 1;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Anchor flower crown cleanly right behind the precision tip (0,0) -> (pointer.x + 11, pointer.y + 12)
      const flowerCenterX = pointer.x + 11;
      const flowerCenterY = pointer.y + 12;

      // 1. Silky trailing pollen ribbon from the flower core
      while (ribbonPoints.length > 0 && now - ribbonPoints[0].bornAt > 130) {
        ribbonPoints.shift();
      }
      if (ribbonPoints.length >= 1 && pointer.visible && pointer.mode !== 'input') {
        const pts = [...ribbonPoints, { x: flowerCenterX, y: flowerCenterY, bornAt: now }];
        for (let i = 1; i < pts.length; i += 1) {
          const p0 = pts[i - 1];
          const p1 = pts[i];
          const ageAlpha = Math.max(0, 1 - (now - p1.bornAt) / 130);
          const progress = i / pts.length;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle =
            i % 2 === 0
              ? `rgba(251, 113, 133, ${(0.58 * ageAlpha * progress).toFixed(3)})`
              : `rgba(251, 191, 36, ${(0.58 * ageAlpha * progress).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.9, progress * 3.4 * ageAlpha);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      // 2. Click bloom shockwaves centered on click hotspot (0, 0)
      for (let i = shockwaves.length - 1; i >= 0; i -= 1) {
        const sw = shockwaves[i];
        sw.radius += 2.6 * dtScale;
        const alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
        if (sw.radius >= sw.maxRadius) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(251, 191, 36, ${(alpha * 0.8).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // 3. Trailing drifting micro-petals & mini-blossoms
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += dtScale;
        p.x += p.vx * dtScale;
        p.y += p.vy * dtScale;
        p.vy += 0.024 * dtScale;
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
        ctx.globalAlpha = alpha * 0.9;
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

      // 4. Unified Combined Floral-Pointer Cursor (hidden over text inputs so native I-beam shows)
      if (pointer.visible && pointer.mode !== 'input') {
        pointer.scale += (pointer.targetScale - pointer.scale) * 0.36;
        pointer.spinAngle = (pointer.spinAngle + 0.018 * dtScale) % (Math.PI * 2);

        const isInteractive = pointer.mode === 'interactive';
        const bloomRadius = (isInteractive ? 15.5 : 13) * pointer.scale;

        // 4A. Blooming 8-Petal Lotus Crown right beneath pointer wing
        ctx.save();
        ctx.translate(flowerCenterX, flowerCenterY);
        ctx.rotate(pointer.spinAngle);

        const petalInner = bloomRadius * 0.34;
        const petalOuter = bloomRadius * 0.95;
        const petalSpread = bloomRadius * 0.28;
        for (let i = 0; i < 8; i += 1) {
          ctx.save();
          ctx.rotate((i / 8) * Math.PI * 2);
          ctx.beginPath();
          ctx.moveTo(0, -petalOuter);
          ctx.bezierCurveTo(petalSpread, -petalOuter + petalSpread * 1.1, petalSpread, -petalInner - petalSpread * 0.6, 0, -petalInner);
          ctx.bezierCurveTo(-petalSpread, -petalInner - petalSpread * 0.6, -petalSpread, -petalOuter + petalSpread * 1.1, 0, -petalOuter);
          ctx.fillStyle =
            i % 2 === 0
              ? isInteractive
                ? '#F43F5E'
                : 'rgba(251, 113, 133, 0.9)'
              : isInteractive
                ? '#FBBF24'
                : 'rgba(244, 114, 182, 0.88)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.lineWidth = 0.7;
          ctx.stroke();
          ctx.restore();
        }

        // Golden pollen core of the attached flower
        ctx.beginPath();
        ctx.arc(0, 0, bloomRadius * 0.26, 0, Math.PI * 2);
        ctx.fillStyle = '#FDE047';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.restore();

        // 4B. Precision Floral Pointer Spear Tip exactly at hotspot (pointer.x, pointer.y)
        ctx.save();
        ctx.translate(pointer.x, pointer.y);
        const arrowScale = pointer.pressed ? 0.88 : isInteractive ? 1.08 : 1;
        ctx.scale(arrowScale, arrowScale);

        const grad = ctx.createLinearGradient(0, 0, 14, 16);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.35, isInteractive ? '#FBBF24' : '#FB7185');
        grad.addColorStop(1, '#BE123C');

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(14.5, 6.2);
        ctx.quadraticCurveTo(8.5, 8.2, 6.2, 14.5);
        ctx.closePath();

        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineJoin = 'round';
        ctx.lineWidth = 1.65;
        ctx.strokeStyle = '#1E0820';
        ctx.stroke();

        // Subtle crisp white inner highlight at click tip
        ctx.beginPath();
        ctx.arc(1.8, 1.8, 1.1, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();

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

      const recentlyMoved = now - pointer.lastMovePerf < 320;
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
        pointer.lastSpawnX = latest.clientX + 11;
        pointer.lastSpawnY = latest.clientY + 12;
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
        pointer.targetScale = 0.7;
      } else if (customLabelEl) {
        pointer.mode = 'interactive';
        pointer.label = customLabelEl.getAttribute('data-cursor') || '';
        pointer.targetScale = pointer.pressed ? 0.84 : 1.28;
      } else if (interactiveEl) {
        pointer.mode = 'interactive';
        pointer.label = '';
        pointer.targetScale = pointer.pressed ? 0.84 : 1.18;
      } else {
        pointer.mode = 'default';
        pointer.label = '';
        pointer.targetScale = pointer.pressed ? 0.84 : 1;
      }

      if (!isInput) {
        for (let s = 0; s < samples.length; s += 1) {
          const pt = samples[s];
          const fx = pt.clientX + 11;
          const fy = pt.clientY + 12;
          const prevRibbon = ribbonPoints[ribbonPoints.length - 1];
          if (!prevRibbon || Math.hypot(fx - prevRibbon.x, fy - prevRibbon.y) > 3) {
            ribbonPoints.push({ x: fx, y: fy, bornAt: now });
            if (ribbonPoints.length > 14) ribbonPoints.shift();
          }
        }

        const flowerX = pointer.x + 11;
        const flowerY = pointer.y + 12;
        const dist = Math.hypot(flowerX - pointer.lastSpawnX, flowerY - pointer.lastSpawnY);
        if (dist > 7 && now - lastSpawnAt > 16) {
          lastSpawnAt = now;
          const color = BLOOM_COLORS[Math.floor(Math.random() * BLOOM_COLORS.length)];
          const moveAng =
            Math.atan2(flowerY - pointer.lastSpawnY, flowerX - pointer.lastSpawnX) +
            (Math.random() - 0.5);
          const speed = 0.3 + Math.random() * 0.7;
          spawnPetal(
            flowerX,
            flowerY,
            Math.cos(moveAng) * -speed,
            Math.sin(moveAng) * -speed + 0.35,
            3.0 + Math.random() * 2.2,
            color,
            (Math.random() - 0.5) * 0.16,
            Math.random() > 0.72
          );
          pointer.lastSpawnX = flowerX;
          pointer.lastSpawnY = flowerY;
        }
      }

      syncLabelDom();
      renderFrame(now);
      scheduleTick();
    };

    const handlePointerDown = (e) => {
      if (e.button !== 0) return;
      const now = performance.now();
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.pressed = true;
      pointer.targetScale = 0.84;
      pointer.lastMovePerf = now;

      const target = e.target instanceof Element ? e.target : null;
      const isInput = Boolean(target?.closest('input, textarea, select'));
      if (!isInput && pointer.visible) {
        shockwaves.push({ x: e.clientX, y: e.clientY, radius: 6, maxRadius: 38 });
        for (let i = 0; i < 7; i += 1) {
          const ang = (i / 7) * Math.PI * 2 + Math.random() * 0.25;
          const spd = 1.4 + Math.random() * 1.4;
          spawnPetal(
            e.clientX + 8,
            e.clientY + 8,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd,
            3.4 + Math.random() * 2.3,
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
        pointer.mode === 'interactive' ? (pointer.label ? 1.28 : 1.18) : pointer.mode === 'input' ? 0.7 : 1;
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
      document.documentElement.classList.remove('pv-has-floral-cursor');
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
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[72]"
      />

      <div
        ref={labelRef}
        aria-hidden="true"
        className="fixed top-0 left-0 px-2.5 py-1 rounded-full bg-[#1B0726]/92 text-amber-200 border border-rose-400/50 text-[10px] font-bold tracking-wide shadow-lg pointer-events-none z-[73] whitespace-nowrap transition-opacity duration-100 will-change-transform"
        style={{ opacity: 0 }}
      />
    </>
  );
}
