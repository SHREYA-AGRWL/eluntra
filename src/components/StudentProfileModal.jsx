import { useEffect } from "react";
import { Avatar } from "./BrandLogo";
import { CloseIcon, GraduationCapIcon, MessageIcon, ShieldCheckIcon } from "./Icons";
import { formatAcademicStatus, getConnectionStatus } from "./StudentCard";

function safeExternalUrl(value) {
  if (!value) return "";
  try {
    const parsed = new URL(value);
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
}

export default function StudentProfileModal({
  student,
  currentUserId,
  currentUserSkills = [],
  connectionRequests,
  connectionActionLoading,
  onClose,
  onConnect,
  onRespond,
  onMessage,
}) {
  useEffect(() => {
    if (!student) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [student, onClose]);

  if (!student) return null;

  const { status, connection } = getConnectionStatus(
    connectionRequests,
    currentUserId,
    student.id
  );
  const yearLabel = formatAcademicStatus(student.year);
  const skills = Array.isArray(student.skills) ? student.skills : [];
  const interests = Array.isArray(student.interests) ? student.interests : [];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-card modal-card--narrow"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
            <Avatar name={student.name} seed={student.id || student.name} size={56} radius={16} />
            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <h2 id="student-modal-title" style={{ fontSize: "1.35rem" }}>
                  {student.name || "Student"}
                </h2>
                <span className="verified-tick" title="Verified student">
                  <ShieldCheckIcon size={17} />
                </span>
              </div>
              <p style={{ color: "var(--muted)", fontSize: "0.875rem", marginTop: 3 }}>
                {student.branch || "Branch not specified"}
                {yearLabel ? ` · ${yearLabel}` : ""}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close student profile"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div style={{ display: "grid", gap: 18, marginTop: 22 }}>
          <div className="student-college-line">
            <GraduationCapIcon size={16} />
            <span>{student.college || "College not specified"}</span>
          </div>

          {student.headline && (
            <p style={{ color: "var(--ink)", fontWeight: 650, lineHeight: 1.5 }}>
              {student.headline}
            </p>
          )}

          {student.bio && (
            <div className="student-card-block">
              <span className="student-block-label">About</span>
              <p style={{ color: "var(--muted)", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{student.bio}</p>
            </div>
          )}

          {(student.linkedin_url || student.github_url || student.portfolio_url) && (
            <div className="student-card-block">
              <span className="student-block-label">Professional links</span>
              <div className="tag-row">
                {[
                  ["LinkedIn", student.linkedin_url],
                  ["GitHub", student.github_url],
                  ["Portfolio", student.portfolio_url],
                ].map(([label, url]) => [label, safeExternalUrl(url)]).filter(([, url]) => url).map(([label, url]) => (
                  <a key={label} className="tag tag-skill" href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>
                ))}
              </div>
            </div>
          )}

          {student.course && (
            <div className="student-college-line">
              <GraduationCapIcon size={16} />
              <span>{student.course}</span>
            </div>
          )}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
              padding: "12px 14px",
              borderRadius: "var(--radius-sm)",
              background: "var(--bg)",
              border: "1px solid var(--line)",
              fontSize: "0.86rem",
            }}
          >
            <span style={{ color: "var(--muted)" }}>
              Availability:{" "}
              <strong style={{ color: "var(--ink)" }}>
                {student.availability || "Flexible"}
              </strong>
            </span>

            {status === "connected" && (
              <span className="status-pill status-approved">
                <span className="status-pill-dot" /> Connected
              </span>
            )}
            {status === "sent" && (
              <span className="status-pill status-pending">
                <span className="status-pill-dot" /> Request pending
              </span>
            )}
            {status === "received" && (
              <span className="status-pill status-pending">
                <span className="status-pill-dot" /> Wants to connect
              </span>
            )}
          </div>

          <div className="student-card-block">
            <span className="student-block-label">Skills</span>
            <div className="tag-row">
              {skills.length > 0 ? (
                skills.map((skill) => (
                  <span
                    key={skill}
                    className={`tag ${
                      currentUserSkills.includes(skill) ? "tag-match" : "tag-skill"
                    }`}
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p style={{ color: "var(--muted)", fontSize: "0.875rem" }}>
                  No skills added yet.
                </p>
              )}
            </div>
          </div>

          {Array.isArray(student.experience) && student.experience.length > 0 && (
            <div className="student-card-block">
              <span className="student-block-label">Experience</span>
              <ul style={{ margin: 0, paddingLeft: 18, color: "var(--muted)", lineHeight: 1.7 }}>
                {student.experience.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
              </ul>
            </div>
          )}

          {Array.isArray(student.certifications) && student.certifications.length > 0 && (
            <div className="student-card-block">
              <span className="student-block-label">Certifications</span>
              <ul style={{ margin: 0, paddingLeft: 18, color: "var(--muted)", lineHeight: 1.7 }}>
                {student.certifications.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
              </ul>
            </div>
          )}

          {Array.isArray(student.achievements) && student.achievements.length > 0 && (
            <div className="student-card-block">
              <span className="student-block-label">Achievements</span>
              <ul style={{ margin: 0, paddingLeft: 18, color: "var(--muted)", lineHeight: 1.7 }}>
                {student.achievements.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
              </ul>
            </div>
          )}

          <div className="student-card-block">
            <span className="student-block-label">Interests</span>
            <div className="tag-row">
              {interests.length > 0 ? (
                interests.map((interest) => (
                  <span key={interest} className="tag tag-interest">
                    {interest}
                  </span>
                ))
              ) : (
                <p style={{ color: "var(--muted)", fontSize: "0.875rem" }}>
                  No interests added yet.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="wizard-footer" style={{ justifyContent: "flex-end" }}>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>

          {status === "none" && (
            <button
              type="button"
              className="btn btn-primary"
              disabled={connectionActionLoading === student.id}
              onClick={() => onConnect(student.id)}
            >
              {connectionActionLoading === student.id ? "Sending..." : "Connect"}
            </button>
          )}

          {status === "sent" && (
            <button type="button" className="btn btn-tint" disabled>
              Request pending
            </button>
          )}

          {status === "received" && connection && (
            <>
              <button
                type="button"
                className="btn btn-danger-soft"
                disabled={connectionActionLoading === connection.id}
                onClick={() => onRespond(connection.id, "rejected")}
              >
                Decline
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={connectionActionLoading === connection.id}
                onClick={() => onRespond(connection.id, "accepted")}
              >
                Accept request
              </button>
            </>
          )}

          {status === "connected" && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onMessage(student)}
            >
              <MessageIcon size={16} />
              Message
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
