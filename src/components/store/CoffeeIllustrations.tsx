import React from 'react';

/**
 * Minimalist monoline overhead coffee cup, rising steam & coffee beans
 * echoing the 1011 CAFÉ double-ring identity for Hero backdrop depth.
 */
export function HeroCoffeeBackdropSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 620"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Overhead double-ring cup & saucer contour (echoing 1011 mark) */}
      <g stroke="#588DAF" strokeWidth="1.2" opacity="0.16">
        <circle cx="980" cy="145" r="158" />
        <circle cx="980" cy="145" r="118" />
        <circle cx="980" cy="145" r="98" strokeDasharray="5 7" />
        <path d="M1138 145h56" strokeLinecap="round" strokeWidth="1.6" />
      </g>

      {/* Delicate rising aroma ribbons on left margin */}
      <g stroke="#9C6B43" strokeWidth="1.25" strokeLinecap="round" opacity="0.18">
        <path d="M112 520c-18-48 22-84 4-132-16-42 18-76 6-118" />
        <path d="M144 540c16-42-16-78 4-120 18-38-12-72 6-108" />
        <path d="M84 490c-12-34 14-64 2-98" strokeDasharray="4 6" />
      </g>

      {/* Minimalist scattered coffee beans */}
      <g transform="translate(88 124) rotate(-22)" stroke="#9C6B43" strokeWidth="1.3" opacity="0.2">
        <ellipse cx="0" cy="0" rx="18" ry="26" />
        <path d="M-2 -24c6 14-6 32 2 48" strokeLinecap="round" />
      </g>

      <g transform="translate(148 92) rotate(32)" stroke="#588DAF" strokeWidth="1.2" opacity="0.18">
        <ellipse cx="0" cy="0" rx="13" ry="19" />
        <path d="M-1 -17c5 10-5 24 2 34" strokeLinecap="round" />
      </g>

      <g transform="translate(565 538) rotate(18)" stroke="#9C6B43" strokeWidth="1.25" opacity="0.18">
        <ellipse cx="0" cy="0" rx="15" ry="22" />
        <path d="M-2 -20c6 12-5 28 2 40" strokeLinecap="round" />
      </g>

      <g transform="translate(622 508) rotate(-38)" stroke="#588DAF" strokeWidth="1.15" opacity="0.16">
        <ellipse cx="0" cy="0" rx="11" ry="16" />
        <path d="M-1 -14c4 8-4 20 1 28" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/**
 * Botanical Coffea arabica branch with leaves and coffee cherries.
 */
export function CoffeeBranchWatermark({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 320"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <g stroke="#9C6B43" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity="0.16">
        {/* Main stem */}
        <path d="M32 288C96 226 176 154 328 52" />
        {/* Upper leaves */}
        <path d="M126 198c-38-18-56-54-46-88 34 8 64 38 46 88Z" />
        <path d="M126 198c-16-24-28-46-36-70" />
        <path d="M214 128c-32-18-44-50-36-78 30 8 54 36 36 78Z" />
        <path d="M214 128c-12-22-22-40-28-60" />
        {/* Lower leaves */}
        <path d="M168 164c42 4 74 28 84 64-36 6-70-18-84-64Z" />
        <path d="M168 164c26 14 48 28 68 46" />
        <path d="M254 98c38 4 64 24 72 56-32 4-62-16-72-56Z" />
      </g>
      {/* Coffee cherries */}
      <g stroke="#588DAF" strokeWidth="1.3" opacity="0.2">
        <circle cx="152" cy="186" r="9" />
        <circle cx="136" cy="204" r="8" />
        <circle cx="236" cy="116" r="8.5" />
        <circle cx="222" cy="134" r="7.5" />
      </g>
    </svg>
  );
}

/**
 * Minimalist pour-over carafe, gooseneck spout silhouette, and coffee beans.
 */
export function PourOverAndBeansWatermark({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 380 320"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <g stroke="#588DAF" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity="0.16">
        {/* V60 dripper + server */}
        <path d="M110 74h108l-34 52h-40l-34-52Z" />
        <path d="M132 126h64" />
        <path d="M144 126l-24 88c-4 14 6 28 20 28h48c14 0 24-14 20-28l-24-88" />
        <path d="M196 154c24 0 32 16 28 34-3 14-16 22-30 22" />
        {/* Aroma curves */}
        <path d="M150 56c-6-12 6-22 0-34" />
        <path d="M174 52c6-12-6-22 0-34" />
      </g>
      <g stroke="#9C6B43" strokeWidth="1.3" opacity="0.18">
        <g transform="translate(278 214) rotate(22)">
          <ellipse cx="0" cy="0" rx="14" ry="20" />
          <path d="M-1 -18c5 10-5 24 2 36" strokeLinecap="round" />
        </g>
        <g transform="translate(316 238) rotate(-28)">
          <ellipse cx="0" cy="0" rx="11" ry="16" />
          <path d="M-1 -14c4 8-4 19 1 28" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Refined section divider with 3 centered monoline coffee beans.
 */
export function BeanSectionDivider({ className = '' }: { className?: string }) {
  return (
    <div
      className={`mx-auto flex max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8 ${className}`}
      aria-hidden="true"
    >
      <div className="h-px flex-1 bg-[var(--border-subtle)]" />
      <svg width="78" height="24" viewBox="0 0 78 24" fill="none">
        <g transform="translate(15 12) rotate(-24)" stroke="#9C6B43" strokeWidth="1.3" opacity="0.7">
          <ellipse cx="0" cy="0" rx="6" ry="9" />
          <path d="M-1 -8c2.5 5-2 10 1 16" strokeLinecap="round" />
        </g>
        <g transform="translate(39 12) rotate(12)" stroke="#588DAF" strokeWidth="1.4" opacity="0.85">
          <ellipse cx="0" cy="0" rx="6.5" ry="9.5" />
          <path d="M-1 -8.5c2.5 5-2 10.5 1 17" strokeLinecap="round" />
        </g>
        <g transform="translate(63 12) rotate(32)" stroke="#9C6B43" strokeWidth="1.3" opacity="0.7">
          <ellipse cx="0" cy="0" rx="6" ry="9" />
          <path d="M-1 -8c2.5 5-2 10 1 16" strokeLinecap="round" />
        </g>
      </svg>
      <div className="h-px flex-1 bg-[var(--border-subtle)]" />
    </div>
  );
}
