const PETALS = [
  { left: '6%', delay: '0s', duration: '14s', size: 16, opacity: 0.32, rotate: '15deg' },
  { left: '14%', delay: '3s', duration: '17s', size: 14, opacity: 0.26, rotate: '-25deg' },
  { left: '24%', delay: '6s', duration: '15s', size: 18, opacity: 0.28, rotate: '40deg' },
  { left: '35%', delay: '1.5s', duration: '19s', size: 13, opacity: 0.24, rotate: '-15deg' },
  { left: '46%', delay: '4.5s', duration: '16s', size: 17, opacity: 0.3, rotate: '30deg' },
  { left: '58%', delay: '2s', duration: '18s', size: 15, opacity: 0.25, rotate: '-35deg' },
  { left: '68%', delay: '7s', duration: '15s', size: 18, opacity: 0.3, rotate: '20deg' },
  { left: '78%', delay: '0.8s', duration: '17s', size: 14, opacity: 0.26, rotate: '-20deg' },
  { left: '88%', delay: '5s', duration: '16s', size: 16, opacity: 0.28, rotate: '35deg' },
  { left: '94%', delay: '2.8s', duration: '20s', size: 13, opacity: 0.22, rotate: '-40deg' },
];

export default function PetalOverlay() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden select-none"
      aria-hidden="true"
    >
      {PETALS.map((p, idx) => (
        <svg
          key={idx}
          viewBox="0 0 24 24"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
            animationDelay: p.delay,
            animationDuration: p.duration,
            transform: `rotate(${p.rotate})`,
          }}
          className="petal-fall absolute -top-8 text-rose-400"
          fill="currentColor"
        >
          <path d="M12 2C9.5 6 6 9.5 6 13.5C6 17.2 8.7 20 12 20C15.3 20 18 17.2 18 13.5C18 9.5 14.5 6 12 2Z" />
        </svg>
      ))}
    </div>
  );
}
