import { useState } from 'react';

export default function TiltGlassCard({
  children,
  className = '',
  orbClassName = '',
  onClick,
  maxTilt = 14,
}) {
  const [tilt, setTilt] = useState({
    rx: -3,
    ry: 6,
    gx: 65,
    gy: 35,
    active: false,
  });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * (maxTilt * 2),
      ry: (x - 0.5) * (maxTilt * 2),
      gx: Math.round(x * 100),
      gy: Math.round(y * 100),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({
      rx: -3,
      ry: 6,
      gx: 65,
      gy: 35,
      active: false,
    });
  };

  return (
    <div
      className="relative py-2 px-1"
      style={{ perspective: '950px' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Floating Iridescent Morphing 3D Orb behind the frosted glass */}
      <div
        aria-hidden="true"
        className={`orb-morph pointer-events-none absolute -inset-3 m-auto w-44 h-44 sm:w-52 sm:h-52 opacity-80 blur-[1px] ${orbClassName}`}
        style={{
          background:
            'radial-gradient(circle at 30% 30%, #FDE68A 0%, var(--pv-logo-from, #38BDF8) 42%, var(--pv-logo-mid, #0284C7) 75%, var(--pv-logo-to, #0B3B60) 100%)',
          boxShadow: '0 0 55px var(--pv-petal, rgba(56,189,248,0.45))',
        }}
      />

      {/* Translucent Frosted Glass Card with 3D Cursor Tilt & Dynamic Glare */}
      <div
        onClick={onClick}
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale3d(${
            tilt.active ? 1.03 : 1
          }, ${tilt.active ? 1.03 : 1}, 1)`,
          transition: tilt.active ? 'transform 100ms ease-out' : 'transform 450ms ease-out',
        }}
        className={`relative z-10 overflow-hidden rounded-3xl backdrop-blur-2xl bg-black/45 border border-white/30 shadow-[0_24px_55px_rgba(0,0,0,0.28)] ${
          onClick ? 'cursor-pointer' : ''
        } ${className}`}
      >
        {/* Cursor-tracking specular glass spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: tilt.active ? 0.95 : 0.45,
            background: `radial-gradient(circle 210px at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.34), rgba(255,255,255,0.06) 45%, transparent 72%)`,
          }}
        />

        {/* Subtle frosted noise sheen border */}
        <div className="relative z-10">{children}</div>
      </div>
    </div>
  );
}
