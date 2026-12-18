import { useState } from "react";
import avatarBlueHair from "../assets/avatars/blue-hair.webp";
import avatarRedGlasses from "../assets/avatars/red-hair-glasses.webp";
import avatarMoustache from "../assets/avatars/curly-moustache.webp";
import avatarBun from "../assets/avatars/bun-earrings.webp";
import avatarCurlyGlasses from "../assets/avatars/curly-glasses.webp";
import avatarHoodie from "../assets/avatars/green-hoodie.webp";
import avatarBeanie from "../assets/avatars/beanie.webp";
import avatarCat from "../assets/avatars/cat.webp";
import avatarOrangeHair from "../assets/avatars/orange-hair.webp";
import { AVATAR_IDS } from "../data/avatarIds";

const AVATAR_META = {
  "blue-hair": { label: "Blue hair", image: avatarBlueHair },
  "red-hair-glasses": { label: "Red hair", image: avatarRedGlasses },
  "curly-moustache": { label: "Curly moustache", image: avatarMoustache },
  "bun-earrings": { label: "Bun & earrings", image: avatarBun },
  "curly-glasses": { label: "Curly glasses", image: avatarCurlyGlasses },
  "green-hoodie": { label: "Green hoodie", image: avatarHoodie },
  beanie: { label: "Beanie", image: avatarBeanie },
  cat: { label: "Cat", image: avatarCat },
  "orange-hair": { label: "Orange hair", image: avatarOrangeHair },
};

export const AVATAR_OPTIONS = AVATAR_IDS.map((id) => ({
  id,
  ...AVATAR_META[id],
}));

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

export function Avatar({ name, seed, avatarId, size = 46, radius = 12 }) {
  const [imageFailed, setImageFailed] = useState(false);
  const tone = getAvatarTone(seed || name || "S");
  const seedValue = String(seed || name || "Student");
  let hash = 0;
  for (let i = 0; i < seedValue.length; i += 1) hash = (hash * 31 + seedValue.charCodeAt(i)) >>> 0;
  const fallbackId = AVATAR_IDS[hash % AVATAR_IDS.length];
  const selected = AVATAR_OPTIONS.find((avatar) => avatar.id === avatarId) || AVATAR_OPTIONS.find((avatar) => avatar.id === fallbackId);
  return (
    <span
      className={`avatar-badge ${tone} ${selected ? "avatar-badge--selected" : ""}`}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        fontSize: Math.max(12, Math.round(size * 0.34)),
      }}
      title={selected?.label || getInitials(name)}
    >
      {selected && !imageFailed ? (
        <img
          className="avatar-image"
          src={selected.image}
          alt={name ? `${name} avatar` : selected.label || "Student avatar"}
          onError={() => setImageFailed(true)}
          loading="lazy"
          width={size}
          height={size}
        />
      ) : (
        getInitials(name)
      )}
    </span>
  );
}

export function BrandLogo({ dark = true, showTagline = false }) {
  return (
    <div className={`ss-brand ${dark ? "ss-brand--dark" : ""}`} aria-label="Eluntra">
      <svg className="ss-brand-mark" viewBox="0 0 32 32" aria-hidden="true"><path d="M5 5h8v14h14v8H5z" fill="currentColor"/><path d="M19 5h8v8h-8z" fill="currentColor"/></svg>
      <span className="ss-brand-text">
        <span className="ss-brand-name">ELUNTRA</span>
        {showTagline && (
          <small className="ss-brand-sub">Different Minds. One Possibility.</small>
        )}
      </span>
    </div>
  );
}
