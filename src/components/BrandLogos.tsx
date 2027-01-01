import React from 'react';

export interface BrandLogoItem {
  id: string;
  name: string;
  Logo: React.FC<{ className?: string }>;
}

export const CiscoLogo: React.FC<{ className?: string }> = ({ className = 'h-8 w-auto' }) => (
  <svg
    width="71.27"
    height="28"
    viewBox="0 0 112 44"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Cisco bridge bars */}
    <g fill="#049FD9">
      <rect x="13" y="11" width="3.5" height="7" rx="1.75" />
      <rect x="23" y="7" width="3.5" height="11" rx="1.75" />
      <rect x="33" y="2" width="3.5" height="19" rx="1.75" />
      <rect x="43" y="7" width="3.5" height="11" rx="1.75" />
      <rect x="53" y="11" width="3.5" height="7" rx="1.75" />
      <rect x="63" y="7" width="3.5" height="11" rx="1.75" />
      <rect x="73" y="2" width="3.5" height="19" rx="1.75" />
      <rect x="83" y="7" width="3.5" height="11" rx="1.75" />
      <rect x="93" y="11" width="3.5" height="7" rx="1.75" />
    </g>
    <text
      x="56"
      y="40"
      textAnchor="middle"
      fill="#005073"
      fontFamily="Manrope, Inter, Arial, sans-serif"
      fontWeight="800"
      fontSize="16"
      letterSpacing="0.18em"
    >
      CISCO
    </text>
  </svg>
);

export const DellLogo: React.FC<{ className?: string }> = ({ className = 'h-9 w-auto' }) => (
  <svg
    width="36"
    height="36"
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="24" cy="24" r="21" stroke="#007DB8" strokeWidth="2.5" />
    <g
      fill="#007DB8"
      fontFamily="Manrope, Inter, Arial, sans-serif"
      fontWeight="800"
      fontSize="11.5"
    >
      <text x="6.5" y="28">D</text>
      <text x="15.8" y="28" transform="rotate(-24 19.2 24)">E</text>
      <text x="25.2" y="28">L</text>
      <text x="33.2" y="28">L</text>
    </g>
  </svg>
);

export const MicrosoftLogo: React.FC<{ className?: string }> = ({ className = 'h-7 w-auto' }) => (
  <svg
    width="136.5"
    height="28"
    viewBox="0 0 156 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="2" y="4" width="11" height="11" fill="#F25022" />
    <rect x="15" y="4" width="11" height="11" fill="#7FBA00" />
    <rect x="2" y="17" width="11" height="11" fill="#00A4EF" />
    <rect x="15" y="17" width="11" height="11" fill="#FFB900" />
    <text
      x="35"
      y="23"
      fill="#5E6368"
      fontFamily="Inter, 'Segoe UI', Arial, sans-serif"
      fontWeight="600"
      fontSize="21"
      letterSpacing="-0.02em"
    >
      Microsoft
    </text>
  </svg>
);

export const FortinetLogo: React.FC<{ className?: string }> = ({ className = 'h-6 w-auto' }) => (
  <svg
    width="121.6"
    height="24"
    viewBox="0 0 152 30"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <text
      x="2"
      y="22"
      fill="#231F20"
      fontFamily="Manrope, Inter, Arial, sans-serif"
      fontWeight="800"
      fontSize="19"
    >
      F
    </text>
    {/* Iconic Fortinet 8-segment red grid O */}
    <g fill="#EE3124">
      <rect x="16.2" y="8" width="4.4" height="3.8" rx="0.8" />
      <rect x="21.8" y="8" width="4.4" height="3.8" rx="0.8" />
      <rect x="27.4" y="8" width="4.4" height="3.8" rx="0.8" />
      <rect x="16.2" y="13.1" width="4.4" height="3.8" rx="0.8" />
      <rect x="27.4" y="13.1" width="4.4" height="3.8" rx="0.8" />
      <rect x="16.2" y="18.2" width="4.4" height="3.8" rx="0.8" />
      <rect x="21.8" y="18.2" width="4.4" height="3.8" rx="0.8" />
      <rect x="27.4" y="18.2" width="4.4" height="3.8" rx="0.8" />
    </g>
    <text
      x="35.5"
      y="22"
      fill="#231F20"
      fontFamily="Manrope, Inter, Arial, sans-serif"
      fontWeight="800"
      fontSize="19"
      letterSpacing="0.08em"
    >
      RTINET
    </text>
  </svg>
);

export const HpLogo: React.FC<{ className?: string }> = ({ className = 'h-9 w-auto' }) => (
  <svg
    width="36"
    height="36"
    viewBox="0 0 44 44"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="22" cy="22" r="20" fill="#0096D6" />
    <text
      x="21"
      y="29.5"
      textAnchor="middle"
      fill="#FFFFFF"
      fontFamily="Manrope, Inter, Arial, sans-serif"
      fontWeight="800"
      fontStyle="italic"
      fontSize="22"
      letterSpacing="-0.04em"
    >
      hp
    </text>
  </svg>
);

export const AwsLogo: React.FC<{ className?: string }> = ({ className = 'h-8 w-auto' }) => (
  <svg
    width="72.42"
    height="32"
    viewBox="0 0 86 38"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <text
      x="43"
      y="21"
      textAnchor="middle"
      fill="#232F3E"
      fontFamily="Manrope, Inter, Arial, sans-serif"
      fontWeight="800"
      fontSize="22"
      letterSpacing="-0.03em"
    >
      aws
    </text>
    <path
      d="M12 26.5C28 35.5 55 35.5 72 26.5"
      stroke="#FF9900"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <path
      d="M67 24.5L74.5 25.4L71.5 32"
      stroke="#FF9900"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const UbiquitiLogo: React.FC<{ className?: string }> = ({ className = 'h-7 w-auto' }) => (
  <svg
    width="126"
    height="28"
    viewBox="0 0 144 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Ubiquiti blue segmented U emblem */}
    <path
      d="M4 6H9V16.5C9 20.6 11.4 23 15.5 23C19.6 23 22 20.6 22 16.5V6H27V16.8C27 23.2 22.4 27.5 15.5 27.5C8.6 27.5 4 23.2 4 16.8V6Z"
      fill="#0559C9"
    />
    <rect x="4" y="6" width="5" height="3" fill="#00A0E9" />
    <rect x="11" y="9" width="3.2" height="3.2" rx="0.6" fill="#0559C9" opacity="0.55" />
    <text
      x="36"
      y="22.5"
      fill="#1E293B"
      fontFamily="Manrope, Inter, Arial, sans-serif"
      fontWeight="700"
      fontSize="16.5"
      letterSpacing="0.14em"
    >
      UBIQUITI
    </text>
  </svg>
);

export const LenovoLogo: React.FC<{ className?: string }> = ({ className = 'h-7 w-auto' }) => (
  <svg
    width="105"
    height="28"
    viewBox="0 0 120 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="2" y="2" width="116" height="28" rx="1.5" fill="#E2231A" />
    <text
      x="60"
      y="22"
      textAnchor="middle"
      fill="#FFFFFF"
      fontFamily="Manrope, Inter, Arial, sans-serif"
      fontWeight="700"
      fontSize="18"
      letterSpacing="-0.01em"
    >
      Lenovo
    </text>
  </svg>
);

export const BRAND_LOGOS: readonly BrandLogoItem[] = [
  { id: 'cisco', name: 'Cisco', Logo: CiscoLogo },
  { id: 'dell', name: 'Dell', Logo: DellLogo },
  { id: 'microsoft', name: 'Microsoft', Logo: MicrosoftLogo },
  { id: 'fortinet', name: 'Fortinet', Logo: FortinetLogo },
  { id: 'hp', name: 'HP', Logo: HpLogo },
  { id: 'aws', name: 'AWS', Logo: AwsLogo },
  { id: 'ubiquiti', name: 'Ubiquiti', Logo: UbiquitiLogo },
  { id: 'lenovo', name: 'Lenovo', Logo: LenovoLogo },
];
