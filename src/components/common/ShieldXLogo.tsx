import React from 'react';

interface ShieldXLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  subtitle?: string;
}

export const ShieldXLogo: React.FC<ShieldXLogoProps> = ({
  size = 'md',
  showText = true,
  subtitle,
}) => {
  const dims =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-9 w-9';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className={`relative flex items-center justify-center ${dims}`}>
        <div className="absolute inset-0 rounded-xl bg-blue-500/20 blur-md" />
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative h-full w-full drop-shadow-[0_4px_12px_rgba(37,99,235,0.45)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="shieldxGrad" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="50%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient id="shieldxInner" x1="12" y1="10" x2="36" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#091224" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <path
            d="M24 3.5L7.5 10.2V22.4C7.5 33.1 14.5 41.9 24 44.8C33.5 41.9 40.5 33.1 40.5 22.4V10.2L24 3.5Z"
            fill="url(#shieldxGrad)"
          />
          <path
            d="M24 6.8L10.5 12.3V22.4C10.5 31.3 16.2 38.7 24 41.3C31.8 38.7 37.5 31.3 37.5 22.4V12.3L24 6.8Z"
            fill="url(#shieldxInner)"
          />
          <path
            d="M17.2 24.3L21.9 29L31.4 18.8"
            stroke="#22C55E"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-bold tracking-tight text-white ${
              size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Shield<span className="text-blue-400">X</span>
          </span>
          {subtitle ? (
            <span className="text-[10px] font-medium uppercase tracking-widest text-slate-400 mt-0.5">
              {subtitle}
            </span>
          ) : (
            <span className="text-[10px] font-medium uppercase tracking-widest text-blue-400/80 mt-0.5">
              Antivirus SaaS
            </span>
          )}
        </div>
      )}
    </div>
  );
};
