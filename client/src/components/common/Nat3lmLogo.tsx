import React from 'react';

export const Nat3lmLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <span
    aria-label="Nat3lm"
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: compact ? '0.42rem' : '0.55rem',
      direction: 'ltr',
      whiteSpace: 'nowrap',
    }}
  >
    <svg
      width={compact ? 30 : 38}
      height={compact ? 30 : 38}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
    >
      <path d="M10 21C26 21 39 27 48 38V82C39 72 26 66 10 66V21Z" fill="#202B70" />
      <path d="M86 21C70 21 57 27 48 38V82C57 72 70 66 86 66V21Z" fill="#F7931E" />
      <path d="M48 38V82" stroke="#FFFFFF" strokeWidth="4" />
      <path
        d="M31 33C41 31 54 32 60 38C66 44 64 53 57 57C66 58 70 64 67 70C63 78 50 81 38 76"
        stroke="#FFFFFF"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M17 21V66" stroke="#FFFFFF" strokeWidth="5" />
    </svg>
    <span
      style={{
        fontFamily: "'IBM Plex Sans Arabic', 'Inter', sans-serif",
        fontSize: compact ? '1.18rem' : '1.38rem',
        lineHeight: 1,
        fontWeight: 800,
        letterSpacing: '-0.03em',
        color: '#202B70',
      }}
    >
      nat3lm
    </span>
  </span>
);
