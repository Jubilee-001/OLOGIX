import React from 'react';

interface OlogsMarkProps {
  className?: string;
  theme?: 'dark' | 'light';
}

/**
 * Vector architectural emblem inspired by Concept 03.
 * Depicts layered infrastructure monoliths framed by a forward-facing engineering bracket.
 */
export const OlogsMark: React.FC<OlogsMarkProps> = ({
  className = 'h-10 w-10',
  theme = 'dark',
}) => {
  const primaryFill = theme === 'light' ? '#FFFFFF' : '#102B50';
  const accentFill = theme === 'light' ? '#4C9CE8' : '#2878C7';

  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Blue engineering bracket wrapping behind the upper ridge and lower pillar */}
      <path
        d="M36 6L84 30V83L54 102V91.5L74.5 78.5V35.5L46 21.5L36 26.5V6Z"
        fill={accentFill}
      />

      {/* Left architectural monolith — top layer */}
      <path
        d="M12 37L46 23.5L70 35.5V46L46 34.5L12 47.5V37Z"
        fill={primaryFill}
      />
      {/* Left architectural monolith — middle layer */}
      <path
        d="M12 52.5L46 40.5L70 50.5V61L46 52L12 63V52.5Z"
        fill={primaryFill}
      />
      {/* Left architectural monolith — bottom layer */}
      <path
        d="M12 68L46 58L70 65.5V74.5L63.5 79L46 76.5L12 79V68Z"
        fill={primaryFill}
      />

      {/* Grounded structural pillar beneath the monolith */}
      <path
        d="M36.5 80.5L46 79.5L51.5 80.3V112H36.5V80.5Z"
        fill={primaryFill}
      />

      {/* Right aligned infrastructure segments */}
      <path
        d="M89 35.5L106 41.5V51.5L89 46V35.5Z"
        fill={primaryFill}
      />
      <path
        d="M89 51L106 56V66L89 61.5V51Z"
        fill={primaryFill}
      />
      <path
        d="M89 66.5L106 70.5V80.5L89 77V66.5Z"
        fill={primaryFill}
      />
    </svg>
  );
};

interface OlogsLogoProps {
  variant?: 'horizontal' | 'stacked';
  theme?: 'dark' | 'light';
  className?: string;
}

export const OlogsLogo: React.FC<OlogsLogoProps> = ({
  variant = 'horizontal',
  theme = 'dark',
  className = '',
}) => {
  const textColor = theme === 'light' ? 'text-white' : 'text-[#102B50]';
  const subTextColor = theme === 'light' ? 'text-[#C8DCF2]' : 'text-[#102B50]';

  if (variant === 'stacked') {
    return (
      <div className={`inline-flex flex-col items-center text-center select-none ${className}`}>
        <OlogsMark className="h-16 w-16 mb-2" theme={theme} />
        <span
          className={`font-display text-3xl font-extrabold tracking-[0.06em] leading-none ${textColor}`}
        >
          OLOGS
        </span>
        <span
          className={`mt-1.5 text-[10.5px] font-semibold tracking-[0.2em] uppercase leading-none ${subTextColor}`}
        >
          Technologies Limited
        </span>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none shrink-0 ${className}`}>
      <OlogsMark className="h-8 w-8 sm:h-10 sm:w-10 shrink-0" theme={theme} />
      <div className="flex flex-col justify-center leading-none">
        <span
          className={`font-display text-[20px] min-[380px]:text-[21px] sm:text-[24px] font-extrabold tracking-[0.07em] leading-none ${textColor}`}
        >
          OLOGS
        </span>
        <span
          className={`mt-[4px] text-[9.5px] sm:text-[10px] font-semibold tracking-[0.11em] sm:tracking-[0.13em] uppercase leading-none whitespace-nowrap ${subTextColor}`}
        >
          Technologies Limited
        </span>
      </div>
    </div>
  );
};
