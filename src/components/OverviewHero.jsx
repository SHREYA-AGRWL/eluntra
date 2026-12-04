import "./OverviewHero.css";

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d="M3.5 8.5l3 3 6-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path
        d="M3 8h10M9 4l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function OverviewHero({
  userName = "there",
  unlocked = true,
  items = [],
  onPrimary = () => {},
  onSecondary = () => {},
  onCompleteProfile = () => {},
}) {
  const total = items.length;
  const doneCount = items.filter((item) => item.done).length;
  const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);

  return (
    <section className="ov-hero">
      <div className="ov-hero__main">
        <p className="ov-eyebrow">
          <span className="ov-dot" />
          Your collaboration workspace
        </p>

        <p className="ov-greeting">Good to have you back, {userName}.</p>

        <h2 className="ov-headline">
          Your next collaboration{" "}
          <span className="ov-headline__dim">starts here.</span>
        </h2>

        <p className="ov-lead">
          {unlocked
            ? "Find people who complement your skills, discover ideas worth building, and turn shared interests into real work."
            : "Keep your academic profile updated while your verification status is reviewed."}
        </p>

        <div className="ov-actions">
          <button
            type="button"
            className="ov-btn ov-btn--primary"
            onClick={onPrimary}
          >
            Explore collaborators
            <ArrowIcon />
          </button>
          <button
            type="button"
            className="ov-btn ov-btn--ghost"
            onClick={onSecondary}
          >
            Explore project tracks
          </button>
        </div>

        <p className="ov-note">
          <span className="ov-dot ov-dot--small" />
          {unlocked
            ? "Your student network is unlocked"
            : "Student network unlocks after verification"}
        </p>
      </div>

      <aside className="ov-profile">
        <div className="ov-profile__top">
          <div>
            <p className="ov-profile__label">Your profile</p>
            <h3 className="ov-profile__title">Make your profile stand out</h3>
          </div>
          <span className="ov-profile__percent">{percent}%</span>
        </div>

        <div
          className="ov-bar"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div className="ov-bar__fill" style={{ width: `${percent}%` }} />
        </div>

        <p className="ov-profile__count">
          {doneCount} of {total} profile essentials complete
        </p>

        <ul className="ov-checklist">
          {items.map((item) => (
            <li key={item.label} className={item.done ? "is-done" : ""}>
              <span className="ov-check">{item.done && <CheckIcon />}</span>
              {item.label}
            </li>
          ))}
        </ul>

        <button type="button" className="ov-link" onClick={onCompleteProfile}>
          Complete your profile
          <ArrowIcon />
        </button>
      </aside>
    </section>
  );
}