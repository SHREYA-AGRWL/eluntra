import { Avatar } from "./BrandLogo";

const PREVIEW_SLOTS = [
  { id: "frontend", role: "Frontend", skill: "React", avatarId: "blue-hair", filled: true },
  { id: "backend", role: "Data & backend", skill: "Python", avatarId: "green-hoodie", filled: true },
  { id: "product", role: "Product", skill: "Planning", avatarId: "red-hair-glasses", filled: true },
  { id: "design", role: "UI/UX", skill: "Open role", filled: false },
];

export default function TeamBoardPreview() {
  return (
    <div className="team-preview" aria-label="Illustrative team board with three filled roles and one open UI/UX role">
      <div className="team-preview-head">
        <strong>Team seats</strong>
        <span>Sample data · 3 filled · 1 open</span>
      </div>
      <div className="team-preview-slots">
        {PREVIEW_SLOTS.map((slot) => (
          <div key={slot.id} className={`team-preview-slot ${slot.filled ? "is-filled" : "is-open"}`}>
            <div className="team-preview-orb">
              {slot.filled ? (
                <Avatar name={slot.role} seed={slot.id} avatarId={slot.avatarId} size={52} radius={52} />
              ) : (
                <span className="team-preview-plus" aria-hidden="true">＋</span>
              )}
            </div>
            <span className="team-preview-role">{slot.role}</span>
            <span className="team-preview-skill">{slot.skill}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
