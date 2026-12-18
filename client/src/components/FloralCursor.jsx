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
    if (!enabled) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let viewW = window.innerWidth;
    let viewH = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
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
      mode: 'default', // 'default' | 'interactive' | 'input'
      label: '',
      pressed: false,
      scale: 1,
      targetScale: 1,
      spinAngle: 0,
      lastDrawTime: performance.now(),
      lastActivityAt: performance.now(),
    };

    let rafId = 0;

    const evaluateTarget = (target) => {
      const el = target instanceof Element ? target : null;
      const isInput = Boolean(el?.closest('input, textarea, select, [contenteditable="true"]'));
      const customLabelEl = el?.closest('[data-cursor]');
      const interactiveEl = el?.closest('a, button, [role="button"], .pv-card-sheen');

      if (isInput) {
        pointer.mode = 'input';
        pointer.label = '';
        pointer.targetScale = 0.55;
      } else if (customLabelEl) {
        pointer.mode = 'interactive';
        pointer.label = customLabelEl.getAttribute('data-cursor') || '';
        pointer.targetScale = pointer.pressed ? 0.84 : 1.32;
      } else if (interactiveEl) {
        pointer.mode = 'interactive';
        pointer.label = '';
        pointer.targetScale = pointer.pressed ? 0.84 : 1.22;
      } else {
        pointer.mode = 'default';
        pointer.label = '';
        pointer.targetScale = pointer.pressed ? 0.84 : 1;
      }
      return isInput;
    };

    const spawnJoinedPair = (x, y, vx, vy, baseSize, colorIdx) => {
      // Spawn both a floral petal AND a companion sparkle star at the exact same place & time
      if (particles.length > 46) particles.splice(0, 2);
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
        size: baseSize * 1.1,
        color: starColor,
        life: 0,
        maxLife: 14,
        angle: 0,
        spinSpeed: 0.12,
      });
    };

    // Unified single-canvas render pass: cursor lotus + orbiting stars + trailing stars/petals + label badge share ONE frame & (x,y)
    const drawFrame = (now) => {
      const dt = Math.min(32, Math.max(1, now - pointer.lastDrawTime));
      pointer.lastDrawTime = now;
      const dtScale = dt / 16.67;

      ctx.clearRect(0, 0, viewW, viewH);

      // 1. Snappy golden-rose silk trail anchored up to live pointer.x / pointer.y
      while (ribbonPoints.length > 0 && now - ribbonPoints[0].bornAt > 125) {
        ribbonPoints.shift();
      }
      if (ribbonPoints.length >= 1 && pointer.visible && pointer.mode !== 'input') {
        const pts = [...ribbonPoints, { x: pointer.x, y: pointer.y, bornAt: now }];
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
          ctx.lineWidth = Math.max(0.8, segFrac * 3.6 * ageNorm);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      // 2. Click shockwaves centered exactly on click hotspot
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

      // 3. Joined micro-petals & stars moving smoothly out from exact pointer emission point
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

      // 4. Unified Sacred Lotus Mandala Ring + Counter-Orbiting Stars + Center Jewel locked 1:1 to (pointer.x, pointer.y)
      if (pointer.visible) {
        pointer.scale += (pointer.targetScale - pointer.scale) * 0.55;
        pointer.spinAngle = (pointer.spinAngle + 0.026 * dtScale) % (Math.PI * 2);

        const isInput = pointer.mode === 'input';
        const isInteractive = pointer.mode === 'interactive';
        const ringR = 17.5 * pointer.scale;

        ctx.save();
        ctx.globalAlpha = isInput ? 0.25 : 1;
        ctx.translate(pointer.x, pointer.y);

        // Rotating 8-Petal Lotus Mandala
        ctx.save();
        ctx.rotate(pointer.spinAngle);

        ctx.beginPath();
        ctx.arc(0, 0, ringR, 0, Math.PI * 2);
        ctx.setLineDash([3, 4.5]);
        ctx.strokeStyle = isInteractive ? 'rgba(251, 113, 133, 0.95)' : 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.setLineDash([]);

        const innerR = ringR * 0.55;
        const outerR = ringR * 1.06;
        const spread = ringR * 0.16;
        for (let i = 0; i < 8; i += 1) {
          ctx.save();
          ctx.rotate((i / 8) * Math.PI * 2);
          ctx.beginPath();
          ctx.moveTo(0, -outerR);
          ctx.bezierCurveTo(spread, -outerR + spread * 1.4, spread, -innerR - spread, 0, -innerR);
          ctx.bezierCurveTo(-spread, -innerR - spread, -spread, -outerR + spread * 1.4, 0, -outerR);
          ctx.fillStyle =
            i % 2 === 0
              ? isInteractive
                ? 'rgba(244, 63, 94, 0.9)'
                : 'rgba(251, 113, 133, 0.8)'
              : isInteractive
                ? 'rgba(251, 191, 36, 0.92)'
                : 'rgba(251, 191, 36, 0.8)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
          ctx.lineWidth = 0.65;
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();

        // Counter-rotating orbiting Golden & Emerald Sparkle Stars joined on the same ring
        if (!isInput) {
          const revAng = -pointer.spinAngle * 1.45;
          drawFourPointStar(
            ctx,
            Math.cos(revAng) * (ringR + 1.5),
            Math.sin(revAng) * (ringR + 1.5),
            4.8,
            1.5,
            '#FDE047'
          );
          drawFourPointStar(
            ctx,
            Math.cos(revAng + Math.PI) * (ringR + 1.5),
            Math.sin(revAng + Math.PI) * (ringR + 1.5),
            4.5,
            1.4,
            '#34D399'
          );

          // Center glowing pollen jewel synced cleanly at exact cursor center
          drawFourPointStar(ctx, 0, 0, pointer.pressed ? 6.2 : 4.4, 1.8, '#FFFFFF');
          ctx.beginPath();
          ctx.arc(0, 0, pointer.pressed ? 3.2 : 2.3, 0, Math.PI * 2);
          ctx.fillStyle = isInteractive ? '#FB7185' : '#FBBF24';
          ctx.fill();
        }

        ctx.restore();

        // 5. Contextual Action Badge Pill drawn in the exact same Canvas2D frame (zero DOM lag!)
        if (pointer.label && !isInput) {
          const pillText = `✦ ${pointer.label}`;
          ctx.save();
          ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
          const textW = ctx.measureText(pillText).width;
          const pillW = textW + 18;
          const pillH = 22;
          const pillX =
            pointer.x + 24 + pillW > viewW - 10
              ? Math.max(8, pointer.x - pillW - 18)
              : pointer.x + 24;
          const pillY = pointer.y < 32 ? pointer.y + 22 : pointer.y - 18;

          ctx.beginPath();
          ctx.roundRect(pillX, pillY, pillW, pillH, 11);
          ctx.fillStyle = 'rgba(27, 7, 38, 0.92)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(251, 113, 133, 0.65)';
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
      pointer.lastActivityAt = now;

      const isInput = evaluateTarget(e.target);

      if (!isInput) {
        for (let s = 0; s < samples.length; s += 1) {
          const pt = samples[s];
          const prev = ribbonPoints[ribbonPoints.length - 1];
          const distFromPrev = prev
            ? Math.hypot(pt.clientX - prev.x, pt.clientY - prev.y)
            : Math.hypot(pt.clientX - pointer.lastX, pt.clientY - pointer.lastY);

          if (!prev || distFromPrev > 2.5) {
            ribbonPoints.push({ x: pt.clientX, y: pt.clientY, bornAt: now });
            if (ribbonPoints.length > 14) ribbonPoints.shift();
          }
        }

        // Immediate paired petal + sparkle star emission right at exact pointer coordinate (zero delay!)
        const dist = Math.hypot(latest.clientX - pointer.lastX, latest.clientY - pointer.lastY);
        if (dist >= 7) {
          const moveAng =
            Math.atan2(latest.clientY - pointer.lastY, latest.clientX - pointer.lastX) +
            (Math.random() - 0.5) * 0.8;
          const speed = 0.25 + Math.random() * 0.65;
          spawnJoinedPair(
            latest.clientX,
            latest.clientY,
            Math.cos(moveAng) * -speed,
            Math.sin(moveAng) * -speed + 0.25,
            3.2 + Math.random() * 2.0,
            Math.floor(Math.random() * BLOOM_COLORS.length)
          );
          pointer.lastX = latest.clientX;
          pointer.lastY = latest.clientY;
        }
      }

      // Snap scale swiftly and paint immediately on the exact pointermove frame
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
            e.clientX,
            e.clientY,
            Math.cos(ang) * spd,
            Math.sin(ang) * spd,
            3.5 + Math.random() * 1.8,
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
