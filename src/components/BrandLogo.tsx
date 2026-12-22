import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Vector recreation of the 1011 CAFÉ cup-overhead mark (#588DAF).
 * Keeps crisp line geometry at any resolution across navbar, hero, receipts, and admin.
 */
export function Logo1011({ compact = false, className = '' }: BrandLogoProps) {
  if (compact) {
    return (
      <span className={`inline-flex items-center gap-3 select-none ${className}`}>
        <svg
          width="44"
          height="44"
          viewBox="0 0 120 120"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <circle cx="56" cy="60" r="46" stroke="#588DAF" strokeWidth="2.4" />
          <circle cx="56" cy="60" r="40" stroke="#588DAF" strokeWidth="1.4" />
          <line x1="102" y1="60" x2="117" y2="60" stroke="#588DAF" strokeWidth="2.6" strokeLinecap="round" />
          <text
            x="56"
            y="68"
            textAnchor="middle"
            fill="#588DAF"
            fontSize="26"
            fontWeight="500"
            letterSpacing="1.5"
            fontFamily="var(--font-sans), system-ui, sans-serif"
          >
            1011
          </text>
        </svg>
        <span className="flex flex-col leading-none">
          <span className="font-serif text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
            1011 café
          </span>
          <span className="mt-1 text-xs font-medium uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
            Micro Roasters
          </span>
        </span>
      </span>
    );
  }

  return (
    <svg
      width="124"
      height="148"
      viewBox="0 0 140 166"
      fill="none"
      role="img"
      aria-label="1011 café Micro Roasters"
      className={className}
    >
      <circle cx="64" cy="62" r="52" stroke="#588DAF" strokeWidth="2" />
      <circle cx="64" cy="62" r="45.5" stroke="#588DAF" strokeWidth="1.2" />
      <line x1="116" y1="62" x2="132" y2="62" stroke="#588DAF" strokeWidth="2.2" strokeLinecap="round" />
      <text
        x="64"
        y="71"
        textAnchor="middle"
        fill="#1E5577"
        fontSize="28"
        fontWeight="500"
        letterSpacing="2"
        fontFamily="var(--font-sans), system-ui, sans-serif"
      >
        1011
      </text>
      <text
        x="64"
        y="138"
        textAnchor="middle"
        fill="#1E5577"
        fontSize="14.5"
        fontWeight="600"
        letterSpacing="7"
        fontFamily="var(--font-sans), system-ui, sans-serif"
      >
        CAFÉ
      </text>
      <line x1="56" y1="148" x2="72" y2="148" stroke="#588DAF" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
