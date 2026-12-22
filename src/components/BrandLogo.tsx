import React from 'react';

interface BrandLogoProps {
  logoUrl?: string | null;
  businessName: string;
  compact?: boolean;
  variant?: 'header' | 'footer' | 'admin';
}

export function BrandLogo({
  logoUrl,
  businessName,
  compact = false,
  variant = 'header',
}: BrandLogoProps) {
  const src = logoUrl || '/images/logo.png';

  if (variant === 'footer') {
    return (
      <div className="flex flex-col items-start gap-3">
        <img
          src={src}
          alt={businessName}
          loading="eager"
          decoding="async"
          className="h-16 w-16 shrink-0 rounded-full object-contain drop-shadow-[0_2px_12px_rgba(212,160,23,0.28)] md:h-20 md:w-20"
        />
        {!compact && (
          <div className="flex flex-col leading-tight">
            <span className="font-editorial text-xl font-bold tracking-wide text-[#FAF6F0]">
              Urganch Zig‘ir Oshi Markazi
            </span>
          </div>
        )}
      </div>
    );
  }

  if (variant === 'admin') {
    return (
      <div className="flex items-center gap-3">
        <img
          src="/images/logo.png"
          alt="Logo"
          loading="eager"
          decoding="sync"
          className="h-10 w-10 shrink-0 rounded-full object-contain drop-shadow-[0_2px_8px_rgba(212,160,23,0.25)]"
        />
        {!compact && (
          <span className="font-display-serif text-sm font-bold text-[#FAF6F0] sm:text-base">
            Zig‘ir Oshi — Boshqaruv
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
      <img
        src={src}
        alt={businessName}
        loading="eager"
        decoding="async"
        className="h-10 w-10 shrink-0 rounded-full object-contain drop-shadow-[0_2px_10px_rgba(212,160,23,0.28)] sm:h-11 sm:w-11 md:h-12 md:w-12"
      />
      {!compact && (
        <div className="min-w-0 leading-tight">
          <span className="block truncate font-editorial text-base font-bold tracking-wide text-[#FAF6F0] sm:hidden">
            Zig‘ir Oshi
          </span>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4A017] sm:hidden">
            Urganch
          </span>
          <span className="hidden truncate font-editorial text-base font-bold tracking-wide text-[#FAF6F0] sm:block lg:text-xl">
            Urganch Zig‘ir Oshi Markazi
          </span>
        </div>
      )}
    </div>
  );
}

export function InstagramIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}
