import { AlertCircleIcon, LayersIcon, ShieldCheckIcon } from "./Icons";

export function EmptyState({ icon, title, description, action = null }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon" aria-hidden="true">
        {icon || <LayersIcon size={24} />}
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function StudentSkeletonGrid({ count = 6 }) {
  return (
    <div className="students-grid" aria-busy="true" aria-label="Loading students">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="skeleton-card">
          <div className="skeleton-head">
            <div className="skeleton-line skeleton-avatar" />
            <div className="skeleton-meta">
              <div className="skeleton-line skeleton-line--title" />
              <div className="skeleton-line skeleton-line--sub" />
            </div>
          </div>
          <div className="skeleton-line skeleton-line--body" />
          <div className="skeleton-tags">
            <div className="skeleton-line skeleton-pill skeleton-pill--sm" />
            <div className="skeleton-line skeleton-pill skeleton-pill--md" />
            <div className="skeleton-line skeleton-pill skeleton-pill--xs" />
          </div>
          <div className="skeleton-line skeleton-btn" />
        </div>
      ))}
    </div>
  );
}

export function VerificationBanner({
  verification,
  verificationLoading,
  isAdmin,
  onEditProfile,
}) {
  if (verificationLoading || isAdmin || verification?.status === "approved") {
    return null;
  }

  const status = verification?.status;
  const isRejected = status === "rejected";

  return (
    <div
      className={`verification-banner ${isRejected ? "is-rejected" : ""}`}
      role="status"
    >
      <div className="verification-banner-body">
        {isRejected ? <AlertCircleIcon size={22} /> : <ShieldCheckIcon size={22} />}
        <div>
          <h3>
            {isRejected
              ? "Student verification was not approved"
              : status === "pending"
                ? "Student verification under review"
                : "Verification required for full access"}
          </h3>
          <p>
            {isRejected
              ? "Your student verification status is currently rejected. Discover, Connections, Projects, and Messages remain restricted until approved."
              : status === "pending"
                ? "Your verification is pending approval. Once approved, you can browse verified students, send connection requests, and message collaborators."
                : "Only verified students and admins can access Discover Students, Projects, Connections, and Messages. You can still review and update your profile meanwhile."}
          </p>
        </div>
      </div>

      <button
        type="button"
        className="btn btn-secondary btn-sm"
        onClick={onEditProfile}
      >
        Review profile
      </button>
    </div>
  );
}
