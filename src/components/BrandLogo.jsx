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

export function BrandLogo({ dark = true, showTagline = false }) {
  return (
    <div className={`ss-brand ${dark ? "ss-brand--dark" : ""}`} aria-label="Eluntra">
      <span className="ss-brand-text">
        <span className="ss-brand-name">ELUNTRA</span>
        {showTagline && (
          <small className="ss-brand-sub">Different Minds. One Possibility.</small>
        )}
      </span>
    </div>
  );
}
