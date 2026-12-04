export function CoffeeBottle({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 380"
      className={className}
      role="img"
      aria-label="Ilustrasi botol kopi Asara"
    >
      <defs>
        <linearGradient id="asara-liquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8a5a34" />
          <stop offset="45%" stopColor="#5a3620" />
          <stop offset="100%" stopColor="#2b1810" />
        </linearGradient>
        <linearGradient id="asara-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="18%" stopColor="#fffaf2" stopOpacity="0.1" />
          <stop offset="82%" stopColor="#fffaf2" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="asara-cap" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a2418" />
          <stop offset="100%" stopColor="#20130c" />
        </linearGradient>
      </defs>

      {/* shadow */}
      <ellipse cx="120" cy="360" rx="62" ry="10" fill="#4b3223" opacity="0.14" />

      {/* cap */}
      <rect x="92" y="18" width="56" height="26" rx="6" fill="url(#asara-cap)" />
      <rect x="92" y="18" width="56" height="7" rx="3.5" fill="#ffffff" opacity="0.12" />
      <rect x="96" y="44" width="48" height="10" rx="3" fill="#2b1a10" opacity="0.85" />

      {/* neck */}
      <path d="M101 54h38v22c0 8 6 12 12 18l6 6H83l6-6c6-6 12-10 12-18V54Z" fill="#f4ece0" />
      <path d="M101 54h38v22c0 8 6 12 12 18l6 6H83l6-6c6-6 12-10 12-18V54Z" fill="url(#asara-glass)" />

      {/* body */}
      <path
        d="M83 100h74c14 0 24 11 24 25v185c0 17-13 30-30 30H89c-17 0-30-13-30-30V125c0-14 10-25 24-25Z"
        fill="#f7f0e5"
      />
      <path
        d="M83 100h74c14 0 24 11 24 25v185c0 17-13 30-30 30H89c-17 0-30-13-30-30V125c0-14 10-25 24-25Z"
        fill="url(#asara-glass)"
      />

      {/* liquid */}
      <path
        d="M63 138c0-8 6-14 14-14h86c8 0 14 6 14 14v172c0 13-10 22-23 22H86c-13 0-23-9-23-22V138Z"
        fill="url(#asara-liquid)"
      />
      <ellipse cx="120" cy="140" rx="52" ry="7" fill="#a06a3f" opacity="0.55" />

      {/* label */}
      <rect x="64" y="196" width="112" height="112" rx="10" fill="#f8f1e4" />
      <rect x="70" y="202" width="100" height="100" rx="6" fill="none" stroke="#4b3223" strokeOpacity="0.35" />
      <text
        x="120"
        y="246"
        textAnchor="middle"
        fontFamily="Fraunces, Georgia, serif"
        fontSize="26"
        fill="#2b1a10"
        letterSpacing="1"
      >
        Asara
      </text>
      <text
        x="120"
        y="266"
        textAnchor="middle"
        fontFamily="Manrope, sans-serif"
        fontSize="7.5"
        fill="#7c5f4b"
        letterSpacing="3"
      >
        BOTTLED COFFEE
      </text>
      <line x1="88" y1="278" x2="152" y2="278" stroke="#b4683a" strokeWidth="1.2" />
      <text
        x="120"
        y="293"
        textAnchor="middle"
        fontFamily="Manrope, sans-serif"
        fontSize="6.5"
        fill="#7c5f4b"
        letterSpacing="1.6"
      >
        DARI ASA JADI RASA
      </text>

      {/* highlights */}
      <path
        d="M92 116c-8 3-13 10-13 19v166c0 7 2 12 6 16"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.5"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M152 120c6 3 9 8 9 15v160c0 6-1 10-4 13"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.25"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
