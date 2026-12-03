export function getInitials(name) {
  const clean = (name || "Student").trim();
  if (!clean) return "ST";
  return clean
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function getAvatarTone(seed = "") {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 6;
  }
  return `avatar-tone-${Math.abs(hash)}`;
}

export function Avatar({ name, seed, size = 46, radius = 12 }) {
  const tone = getAvatarTone(seed || name || "S");
  return (
    <span
      className={`avatar-badge ${tone}`}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        fontSize: Math.max(12, Math.round(size * 0.34)),
      }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}

export function BrandLogo({ dark = true, showTagline = true }) {
  return (
    <div className={`ss-brand ${dark ? "ss-brand--dark" : ""}`}>
      <span className="ss-brand-mark" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <circle cx="9" cy="12" r="5" stroke="currentColor" strokeWidth="2.1" />
          <circle cx="15" cy="12" r="5" stroke="currentColor" strokeOpacity="0.55" strokeWidth="2.1" />
          <circle cx="12" cy="12" r="1.75" fill="currentColor" />
        </svg>
      </span>
      <span className="ss-brand-text">
        <span className="ss-brand-name">
          skill<span>sync</span>
        </span>
        {showTagline && (
          <small className="ss-brand-sub">Verified Campus Network</small>
        )}
      </span>
    </div>
  );
}
