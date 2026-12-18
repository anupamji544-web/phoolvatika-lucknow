import { useEffect, useRef, useState } from 'react';

const BLOOM_COLORS = [
  '#FB7185', // Crimson Rose
  '#FBBF24', // Marigold Gold
  '#F472B6', // Lotus Pink
  '#C084FC', // Royal Orchid
  '#34D399', // Fresh Leaf Mint
  '#38BDF8', // Sky Bloom
];

function drawFourPointStar(ctx, cx, cy, outerR, innerR, color) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = (i / 8) * Math.PI * 2 - Math.PI * 0.5;
    const px = cx + Math.cos(ang) * r;
    const py = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawPetalShape(ctx, size) {
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(size * 0.95, -size * 0.45, size * 0.85, size * 0.75, 0, size);
  ctx.bezierCurveTo(-size * 0.85, size * 0.75, -size * 0.95, -size * 0.45, 0, -size);
  ctx.fill();
}

export default function FloralCursor() {
  const [enabled, setEnabled] = useState(false);
  const canvasRef = useRef(null);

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
      document.documentElement.classList.remove('pv-cursor-hidden');
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let viewW = window.innerWidth;
    let viewH = window.innerHeight;

    const particles = [];
    const ribbonPoints = [];
    const shockwaves = [];

    const pointer = {
      x: -200,
      y: -200,
      lastX: -200,
      lastY: -200,
      visible: false,
      mode: 'default', // 'default' | 'interactive' | 'input'
      label: '',
      pressed: false,
      scale: 1,
      targetScale: 1,
      spinAngle: 0,
      lastDrawTime: performance.now(),
      lastActivityAt: performance.now(),
      osHidden: false,
    };

    let rafId = 0;

    const syncNativeCursorClass = (shouldHideOs) => {
      if (pointer.osHidden === shouldHideOs) return;
      pointer.osHidden = shouldHideOs;
      if (shouldHideOs) {
        document.documentElement.classList.add('pv-cursor-hidden');
      } else {
        document.documentElement.classList.remove('pv-cursor-hidden');
      }
    };

    const evaluateTarget = (target) => {
      const el = target instanceof Element ? target : null;
      const isInput = Boolean(el?.closest('input, textarea, select, [contenteditable="true"]'));
      const customLabelEl = el?.closest('[data-cursor]');
      const interactiveEl = el?.closest('a, button, [role="button"], .pv-card-sheen');

      if (isInput) {
        pointer.mode = 'input';
        pointer.label = '';
        pointer.targetScale = 0.65;
      } else if (customLabelEl) {
        pointer.mode = 'interactive';
        pointer.label = customLabelEl.getAttribute('data-cursor') || '';
        pointer.targetScale = pointer.pressed ? 0.86 : 1.28;
      } else if (interactiveEl) {
        pointer.mode = 'interactive';
        pointer.label = '';
        pointer.targetScale = pointer.pressed ? 0.86 : 1.18;
      } else {
        pointer.mode = 'default';
        pointer.label = '';
        pointer.targetScale = pointer.pressed ? 0.86 : 1;
      }

      syncNativeCursorClass(pointer.visible && !isInput);
      return isInput;
    };

    const spawnJoinedPair = (x, y, vx, vy, baseSize, colorIdx) => {
      if (particles.length > 44) particles.splice(0, 2);
      const petalColor = BLOOM_COLORS[colorIdx % BLOOM_COLORS.length];
      const starColor = BLOOM_COLORS[(colorIdx + 1) % BLOOM_COLORS.length];

      particles.push({
        kind: 'petal',
        x,
        y,
        vx,
        vy,
        size: baseSize,
        color: petalColor,
        life: 0,
        maxLife: 16,
        angle: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() - 0.5) * 0.18,
      });

      particles.push({
        kind: 'star',
        x,
        y,
        vx: vx * 0.85 + (Math.random() - 0.5) * 0.45,
        vy: vy * 0.85 + (Math.random() - 0.5) * 0.45,
        size: baseSize * 1.08,
        color: starColor,
        life: 0,
        maxLife: 14,
        angle: 0,
        spinSpeed: 0.12,
      });
    };

    // Unified Single-Canvas Frame: Combined Floral Spear Pointer + Attached Rotating Lotus + Orbiting Stars + Petals
    const drawFrame = (now) => {
      const dt = Math.min(32, Math.max(1, now - pointer.lastDrawTime));
      pointer.lastDrawTime = now;
      const dtScale = dt / 16.67;

      ctx.clearRect(0, 0, viewW, viewH);

      // Attach Rotating Lotus Core directly to the pointer body stem so both form ONE combined cursor
      const lotusCenterX = pointer.x + 12;
      const lotusCenterY = pointer.y + 13;

      // 1. Snappy golden-rose silk trail emerging directly from the lotus core
      while (ribbonPoints.length > 0 && now - ribbonPoints[0].bornAt > 125) {
        ribbonPoints.shift();
      }
      if (ribbonPoints.length >= 1 && pointer.visible && pointer.mode !== 'input') {
        const pts = [...ribbonPoints, { x: lotusCenterX, y: lotusCenterY, bornAt: now }];
        for (let i = 1; i < pts.length; i += 1) {
          const p0 = pts[i - 1];
          const p1 = pts[i];
          const ageNorm = Math.max(0, 1 - (now - p1.bornAt) / 125);
          const segFrac = i / pts.length;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle =
            i % 2 === 0
              ? `rgba(251, 113, 133, ${(0.56 * ageNorm).toFixed(3)})`
              : `rgba(251, 191, 36, ${(0.56 * ageNorm).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, segFrac * 3.5 * ageNorm);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      // 2. Click floral shockwaves centered cleanly on click hotspot (pointer.x, pointer.y)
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
        ctx.strokeStyle = `rgba(251, 191, 36, ${(alpha * 0.78).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // 3. Joined drifting micro-petals & sparkle stars
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += dtScale;
        p.x += p.vx * dtScale;
        p.y += p.vy * dtScale;
        p.vy += 0.028 * dtScale;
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

        if (p.kind === 'star') {
          drawFourPointStar(ctx, 0, 0, p.size * 1.15, p.size * 0.34, p.color);
        } else {
          drawPetalShape(ctx, p.size);
        }
        ctx.restore();
      }

      // 4. Unified Combined Cursor (Rotating 8-Petal Lotus Crown + Orbiting Stars + Precision Spear Tip at exact 0,0 hotspot)
      if (pointer.visible && pointer.mode !== 'input') {
        pointer.scale += (pointer.targetScale - pointer.scale) * 0.58;
        pointer.spinAngle = (pointer.spinAngle + 0.026 * dtScale) % (Math.PI * 2);

        const isInteractive = pointer.mode === 'interactive';
        const lotusR = 13.5 * pointer.scale;

        // 4A. Rotating 8-Petal Sacred Lotus Crown attached directly under the pointer spear wing
        ctx.save();
        ctx.translate(lotusCenterX, lotusCenterY);

        ctx.save();
        ctx.rotate(pointer.spinAngle);

        ctx.beginPath();
        ctx.arc(0, 0, lotusR, 0, Math.PI * 2);
        ctx.setLineDash([2.5, 4]);
        ctx.strokeStyle = isInteractive ? 'rgba(251, 113, 133, 0.95)' : 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 1.15;
        ctx.stroke();
        ctx.setLineDash([]);

        const innerR = lotusR * 0.38;
        const outerR = lotusR * 1.05;
        const spread = lotusR * 0.24;
        for (let i = 0; i < 8; i += 1) {
          ctx.save();
          ctx.rotate((i / 8) * Math.PI * 2);
          ctx.beginPath();
          ctx.moveTo(0, -outerR);
          ctx.bezierCurveTo(spread, -outerR + spread * 1.25, spread, -innerR - spread * 0.6, 0, -innerR);
          ctx.bezierCurveTo(-spread, -innerR - spread * 0.6, -spread, -outerR + spread * 1.25, 0, -outerR);
          ctx.fillStyle =
            i % 2 === 0
              ? isInteractive
                ? 'rgba(244, 63, 94, 0.92)'
                : 'rgba(251, 113, 133, 0.85)'
              : isInteractive
                ? 'rgba(251, 191, 36, 0.94)'
                : 'rgba(251, 191, 36, 0.85)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
          ctx.lineWidth = 0.65;
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();

        // Twin counter-rotating Golden & Emerald Sparkle Stars on the Lotus perimeter
        const revAng = -pointer.spinAngle * 1.45;
        drawFourPointStar(
          ctx,
          Math.cos(revAng) * (lotusR + 1.5),
          Math.sin(revAng) * (lotusR + 1.5),
          4.2,
          1.35,
          '#FDE047'
        );
        drawFourPointStar(
          ctx,
          Math.cos(revAng + Math.PI) * (lotusR + 1.5),
          Math.sin(revAng + Math.PI) * (lotusR + 1.5),
          3.9,
          1.25,
          '#34D399'
        );

        // Glowing golden lotus pollen center
        ctx.beginPath();
        ctx.arc(0, 0, lotusR * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = '#FDE047';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 0.75;
        ctx.stroke();
        ctx.restore();

        // 4B. Precision Floral Pointer Spear locked at exact click hotspot (pointer.x, pointer.y)
        ctx.save();
        ctx.translate(pointer.x, pointer.y);
        const spearScale = pointer.pressed ? 0.88 : isInteractive ? 1.08 : 1;
        ctx.scale(spearScale, spearScale);

        const spearGrad = ctx.createLinearGradient(0, 0, 15, 16);
        spearGrad.addColorStop(0, '#FFFFFF');
        spearGrad.addColorStop(0.35, isInteractive ? '#FBBF24' : '#FB7185');
        spearGrad.addColorStop(1, '#BE123C');

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(15, 6.4);
        ctx.quadraticCurveTo(8.8, 8.6, 6.4, 15);
        ctx.closePath();

        ctx.fillStyle = spearGrad;
        ctx.fill();
        ctx.lineJoin = 'round';
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#1E0820';
        ctx.stroke();

        // Tiny bright sparkle star highlight near spear click point
        if (isInteractive) {
          drawFourPointStar(ctx, 2.2, 2.2, 3.0, 1.1, '#FFFFFF');
        } else {
          ctx.beginPath();
          ctx.arc(2, 2, 1.1, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
        }
        ctx.restore();

        // 4C. Contextual Badge Pill drawn in the exact same Canvas2D frame
        if (pointer.label) {
          const pillText = `✦ ${pointer.label}`;
          ctx.save();
          ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
          const textW = ctx.measureText(pillText).width;
          const pillW = textW + 18;
          const pillH = 22;
          const pillX =
            pointer.x + 28 + pillW > viewW - 10
              ? Math.max(8, pointer.x - pillW - 16)
              : pointer.x + 28;
          const pillY = pointer.y + 30 > viewH - 12 ? Math.max(8, pointer.y - 26) : pointer.y + 4;

          ctx.beginPath();
          ctx.roundRect(pillX, pillY, pillW, pillH, 11);
          ctx.fillStyle = 'rgba(27, 7, 38, 0.92)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(251, 113, 133, 0.7)';
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.fillStyle = '#FDE68A';
          ctx.textBaseline = 'middle';
          ctx.fillText(pillText, pillX + 9, pillY + pillH * 0.52);
          ctx.restore();
        }
      }

      window.__pvCursorState = {
        x: Math.round(pointer.x),
        y: Math.round(pointer.y),
        visible: pointer.visible,
        mode: pointer.mode,
        label: pointer.label,
        scale: Number(pointer.scale.toFixed(2)),
        particleCount: particles.length,
        osHidden: pointer.osHidden,
      };
    };

    const hasOngoingMotion = (now) =>
      particles.length > 0 ||
      ribbonPoints.length > 0 ||
      shockwaves.length > 0 ||
      Math.abs(pointer.scale - pointer.targetScale) > 0.01 ||
      now - pointer.lastActivityAt < 2800;

    const scheduleLoop = () => {
      if (!rafId && pointer.visible && !document.hidden && hasOngoingMotion(performance.now())) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    function tick(now) {
      rafId = 0;
      drawFrame(now);
      if (pointer.visible && !document.hidden && hasOngoingMotion(now)) {
        scheduleLoop();
      }
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (pointer.visible) {
        drawFrame(performance.now());
      }
    };
    resize();

    const handlePointerMove = (e) => {
      const now = performance.now();
      const samples = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      const latest = samples[samples.length - 1] || e;

      if (!pointer.visible) {
        pointer.lastX = latest.clientX + 12;
        pointer.lastY = latest.clientY + 13;
      }
      pointer.x = latest.clientX;
      pointer.y = latest.clientY;
      pointer.visible = true;
      pointer.lastActivityAt = now;

      const isInput = evaluateTarget(e.target);

      if (!isInput) {
        for (let s = 0; s < samples.length; s += 1) {
          const pt = samples[s];
          const fx = pt.clientX + 12;
          const fy = pt.clientY + 13;
          const prev = ribbonPoints[ribbonPoints.length - 1];
          const distFromPrev = prev
            ? Math.hypot(fx - prev.x, fy - prev.y)
            : Math.hypot(fx - pointer.lastX, fy - pointer.lastY);

          if (!prev || distFromPrev > 2.5) {
            ribbonPoints.push({ x: fx, y: fy, bornAt: now });
            if (ribbonPoints.length > 14) ribbonPoints.shift();
          }
        }

        const flowerX = latest.clientX + 12;
        const flowerY = latest.clientY + 13;
        const dist = Math.hypot(flowerX - pointer.lastX, flowerY - pointer.lastY);
        if (dist >= 7) {
          const moveAng =
            Math.atan2(flowerY - pointer.lastY, flowerX - pointer.lastX) +
            (Math.random() - 0.5) * 0.8;
          const speed = 0.25 + Math.random() * 0.65;
          spawnJoinedPair(
            flowerX,
            flowerY,
            Math.cos(moveAng) * -speed,
            Math.sin(moveAng) * -speed + 0.25,
            3.1 + Math.random() * 2.0,
            Math.floor(Math.random() * BLOOM_COLORS.length)
          );
          pointer.lastX = flowerX;
          pointer.lastY = flowerY;
        }
      }

      pointer.scale += (pointer.targetScale - pointer.scale) * 0.65;
      drawFrame(now);
      scheduleLoop();
    };

    const handlePointerDown = (e) => {
      if (e.button !== 0) return;
      const now = performance.now();
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.pressed = true;
      pointer.lastActivityAt = now;
      evaluateTarget(e.target);

      const isInput = pointer.mode === 'input';
      if (!isInput && pointer.visible) {
        shockwaves.push({
          x: e.clientX,
          y: e.clientY,
          radius: 8,
          maxRadius: 38,
        });
        for (let i = 0; i < 6; i += 1) {
          const ang = (i / 6) * Math.PI * 2 + Math.random() * 0.2;
          const spd = 1.6 + Math.random() * 1.2;
          spawnJoinedPair(
            e.clientX + 8,
            e.clientY + 8,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd,
            3.4 + Math.random() * 1.8,
            i
          );
        }
      }
      drawFrame(now);
      scheduleLoop();
    };

    const handlePointerUp = () => {
      pointer.pressed = false;
      evaluateTarget(document.elementFromPoint(pointer.x, pointer.y));
      drawFrame(performance.now());
      scheduleLoop();
    };

    const handlePointerLeave = () => {
      pointer.visible = false;
      pointer.label = '';
      ribbonPoints.length = 0;
      syncNativeCursorClass(false);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      ctx.clearRect(0, 0, viewW, viewH);
    };

    const handleScroll = () => {
      if (!pointer.visible || pointer.x < 0 || pointer.y < 0) return;
      evaluateTarget(document.elementFromPoint(pointer.x, pointer.y));
      drawFrame(performance.now());
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pv-lenis-scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { passive: true });
    window.addEventListener('blur', handlePointerLeave, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave, { passive: true });

    return () => {
      syncNativeCursorClass(false);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (window.__pvCursorState) delete window.__pvCursorState;
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pv-lenis-scroll', handleScroll);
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
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[72]"
    />
  );
}
