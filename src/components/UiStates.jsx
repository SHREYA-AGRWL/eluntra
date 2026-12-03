import StudentVerificationForm from "./StudentVerificationForm";
import { ShieldCheckIcon, SparklesIcon } from "./Icons";

export function EmptyState({ icon, title, description, action = null }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon" aria-hidden="true">
        {icon || <SparklesIcon size={24} />}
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
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div
              className="skeleton-line"
              style={{ width: 48, height: 48, borderRadius: 14, flexShrink: 0 }}
            />
            <div style={{ flex: 1, display: "grid", gap: 8 }}>
              <div className="skeleton-line" style={{ width: "65%" }} />
              <div className="skeleton-line" style={{ width: "45%", height: 11 }} />
            </div>
          </div>
          <div className="skeleton-line" style={{ width: "85%", height: 30 }} />
          <div style={{ display: "flex", gap: 6 }}>
            <div className="skeleton-line" style={{ width: 64, height: 24, borderRadius: 999 }} />
            <div className="skeleton-line" style={{ width: 78, height: 24, borderRadius: 999 }} />
            <div className="skeleton-line" style={{ width: 58, height: 24, borderRadius: 999 }} />
          </div>
          <div className="skeleton-line" style={{ width: "100%", height: 36, marginTop: 8 }} />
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
        <ShieldCheckIcon size={22} />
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

