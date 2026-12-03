export function MonochromeHeroArt() {
  return (
    <div className="mono-art-layer" aria-hidden="true">
      <svg
        className="mono-art-svg"
        viewBox="0 0 1200 760"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="monoGlowTop" cx="50%" cy="22%" r="58%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.11" />
            <stop offset="55%" stopColor="#a1a1aa" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#09090b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="monoArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
            <stop offset="50%" stopColor="#a1a1aa" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.02" />
          </linearGradient>
          <pattern id="monoHairlineGrid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path
              d="M 48 0 L 0 0 0 48"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.045"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        <rect width="1200" height="760" fill="url(#monoHairlineGrid)" />
        <rect width="1200" height="760" fill="url(#monoGlowTop)" />

        {/* Architectural concentric sync rings */}
        <g className="mono-orbit-group">
          <circle
            cx="840"
            cy="330"
            r="340"
            stroke="url(#monoArcGrad)"
            strokeWidth="1"
            strokeDasharray="4 8"
          />
          <circle
            cx="840"
            cy="330"
            r="250"
            stroke="#ffffff"
            strokeOpacity="0.11"
            strokeWidth="1"
          />
          <circle
            cx="840"
            cy="330"
            r="160"
            stroke="#ffffff"
            strokeOpacity="0.16"
            strokeWidth="1"
            strokeDasharray="2 6"
          />
          <ellipse
            cx="840"
            cy="330"
            rx="380"
            ry="136"
            transform="rotate(-18 840 330)"
            stroke="#ffffff"
            strokeOpacity="0.1"
            strokeWidth="1"
          />
          <ellipse
            cx="840"
            cy="330"
            rx="380"
            ry="136"
            transform="rotate(24 840 330)"
            stroke="#a1a1aa"
            strokeOpacity="0.08"
            strokeWidth="1"
          />
        </g>

        {/* Minimalist constellation nodes */}
        <g className="mono-nodes-group">
          <line x1="652" y1="210" x2="840" y2="330" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="1" />
          <line x1="840" y1="330" x2="1035" y2="232" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="1" />
          <line x1="840" y1="330" x2="968" y2="494" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1" />
          <line x1="652" y1="210" x2="720" y2="462" stroke="#ffffff" strokeOpacity="0.1" strokeWidth="1" />

          <circle cx="652" cy="210" r="4" fill="#f5f5f7" fillOpacity="0.72" />
          <circle cx="1035" cy="232" r="3.5" fill="#d4d4d8" fillOpacity="0.55" />
          <circle cx="968" cy="494" r="4.5" fill="#f5f5f7" fillOpacity="0.65" />
          <circle cx="720" cy="462" r="3" fill="#a1a1aa" fillOpacity="0.5" />
          <circle cx="840" cy="330" r="6" fill="#ffffff" fillOpacity="0.85" />
          <circle cx="840" cy="330" r="14" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
}

export function MonochromeDividerArtwork() {
  return (
    <div className="mono-ribbon-art" aria-hidden="true">
      <svg viewBox="0 0 1200 120" fill="none" preserveAspectRatio="none">
        <path
          d="M0 64 C 240 14, 420 112, 660 58 C 880 8, 1020 96, 1200 44"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
        />
        <path
          d="M0 78 C 280 28, 480 118, 720 66 C 920 22, 1060 90, 1200 58"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
          strokeDasharray="3 6"
        />
      </svg>
    </div>
  );
}
