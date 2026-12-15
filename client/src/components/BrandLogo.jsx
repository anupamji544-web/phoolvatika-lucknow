import { useId } from 'react';

export function BrandMark({ className = 'w-9 h-9' }) {
  const uid = useId().replace(/:/g, '');
  const bgId = `pvBg-${uid}`;
  const goldId = `pvGold-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" style={{ stopColor: 'var(--pv-logo-from, #38BDF8)' }} />
          <stop offset="55%" style={{ stopColor: 'var(--pv-logo-mid, #0EA5E9)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--pv-logo-to, #0369A1)' }} />
        </linearGradient>
        <linearGradient id={goldId} x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="50%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      <rect x="3" y="3" width="58" height="58" rx="18" fill={`url(#${bgId})`} />
      <rect
        x="5.5"
        y="5.5"
        width="53"
        height="53"
        rx="15.5"
        stroke={`url(#${goldId})`}
        strokeOpacity="0.6"
        strokeWidth="1.5"
      />

      {/* Lotus / Rose Crown */}
      <path d="M32 13C27.5 19.5 26 26.5 32 34C38 26.5 36.5 19.5 32 13Z" fill="#FFF1F2" />
      <path
        d="M18.5 23.5C19 31.2 23.8 36 31 36.5C28.5 29.8 24.5 25.2 18.5 23.5Z"
        fill="#FFE4E6"
        fillOpacity="0.92"
      />
      <path
        d="M45.5 23.5C45 31.2 40.2 36 33 36.5C35.5 29.8 39.5 25.2 45.5 23.5Z"
        fill="#FFE4E6"
        fillOpacity="0.92"
      />

      {/* Golden Calyx & Stem Arch */}
      <path d="M15 35.5C19.5 41.2 26 42.5 32 39.5C26 37 20.5 35.5 15 35.5Z" fill={`url(#${goldId})`} />
      <path d="M49 35.5C44.5 41.2 38 42.5 32 39.5C38 37 43.5 35.5 49 35.5Z" fill={`url(#${goldId})`} />
      <path d="M32 39.5V48.5" stroke={`url(#${goldId})`} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M23.5 47.5C27.5 45.2 36.5 45.2 40.5 47.5" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
      <circle cx="32" cy="24.5" r="2.2" fill="#F59E0B" />
    </svg>
  );
}

export default function BrandLogo({
  layout = 'horizontal',
  size = 'md',
  darkBg = false,
  subtitle = '',
}) {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8 sm:w-10 sm:h-10',
    lg: 'w-16 h-16',
  };

  const titleSizes = {
    sm: 'text-sm sm:text-base',
    md: 'text-sm sm:text-xl',
    lg: 'text-2xl sm:text-3xl',
  };

  return (
    <div
      className={
        layout === 'stacked'
          ? 'flex flex-col items-center text-center gap-2.5'
          : 'flex items-center gap-1.5 sm:gap-2.5 text-left'
      }
    >
      <BrandMark className={`${iconSizes[size] || iconSizes.md} shrink-0 drop-shadow-md`} />
      <div>
        <span
          className={`font-serif-display font-bold tracking-tight block leading-tight ${
            titleSizes[size] || titleSizes.md
          } ${darkBg ? 'text-white' : 'text-[#2D0A14]'}`}
        >
          Phool
          <span className={darkBg ? 'text-pink-300' : 'text-rose-600'}>Vatika</span>
        </span>
        {subtitle && (
          <span
            className={`text-[9px] sm:text-[10px] font-bold tracking-[0.13em] uppercase block mt-0.5 ${
              darkBg ? 'text-pink-200/80' : 'text-rose-600'
            }`}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
