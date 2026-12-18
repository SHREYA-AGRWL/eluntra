import { Avatar } from "./BrandLogo";
import {
  CheckIcon,
  GraduationCapIcon,
  MessageIcon,
  ShieldCheckIcon,
} from "./Icons";

export function formatAcademicStatus(year) {
  if (year === null || year === undefined || year === "") return "";
  const str = String(year).trim();
  if (!str) return "";
  if (/^\d+$/.test(str)) {
    const num = Number(str);
    if (num >= 1) {
      const mod100 = num % 100;
      const suffix =
        mod100 >= 11 && mod100 <= 13
          ? "th"
          : ({ 1: "st", 2: "nd", 3: "rd" }[num % 10] || "th");
      return `${num}${suffix} Year`;
    }
  }
  return str;
}

export function getConnectionStatus(connectionRequests, currentUserId, studentId) {
  const connection = connectionRequests.find(
    (request) =>
      (request.sender_id === currentUserId &&
        request.receiver_id === studentId) ||
      (request.sender_id === studentId &&
        request.receiver_id === currentUserId)
  );

  if (!connection) return { status: "none", connection: null };
  if (connection.status === "accepted") return { status: "connected", connection };
  if (connection.status === "pending") {
    return {
      status: connection.sender_id === currentUserId ? "sent" : "received",
      connection,
    };
  }
  return { status: "declined", connection };
}

export default function StudentCard({
  student,
  currentUserId,
  currentUserSkills = [],
  connectionRequests,
  connectionActionLoading,
  onConnect,
  onViewProfile,
  onMessage,
  onOpenConnections,
}) {
  const { status } = getConnectionStatus(
    connectionRequests,
    currentUserId,
    student.id
  );
  const yearLabel = formatAcademicStatus(student.year);
  const skills = Array.isArray(student.skills) ? student.skills : [];
  const interests = Array.isArray(student.interests) ? student.interests : [];
  const extraSkills = Math.max(0, skills.length - 4);

  return (
    <article className="student-card">
      <div className="student-card-header">
        <Avatar name={student.name} seed={student.id || student.name} avatarId={student.avatar_id} size={48} />

        <div className="student-card-identity">
          <div className="student-card-name-row">
            <h3 title={student.name || "Student"}>
              {student.name || "Student"}
            </h3>
            <span
              className="verified-tick"
              title="Verified Eluntra student"
              aria-label="Verified student"
            >
              <ShieldCheckIcon size={16} />
            </span>
          </div>

          <p className="student-card-sub">
            {student.branch || "Branch not specified"}
            {yearLabel ? ` · ${yearLabel}` : ""}
          </p>
        </div>
      </div>

      <div className="student-college-line" title={student.college || "College not specified"}>
        <GraduationCapIcon size={15} />
        <span>{student.college || "College not specified"}</span>
      </div>

      <div className="student-card-block">
        <span className="student-block-label">Skills</span>
        <div className="tag-row">
          {skills.length > 0 ? (
            <>
              {skills.slice(0, 4).map((skill) => {
                const isShared = currentUserSkills.includes(skill);
                return (
                  <span
                    key={skill}
                    className={`tag ${isShared ? "tag-match" : "tag-skill"}`}
                    title={isShared ? "Shared skill" : undefined}
                  >
                    {skill}
                  </span>
                );
              })}
              {extraSkills > 0 && (
                <span className="tag">+{extraSkills} more</span>
              )}
            </>
          ) : (
            <span className="tag">No skills added yet</span>
          )}
        </div>
      </div>

      <div className="student-card-block">
        <span className="student-block-label">Interests</span>
        <div className="tag-row">
          {interests.length > 0 ? (
            interests.slice(0, 3).map((interest) => (
              <span key={interest} className="tag tag-interest">
                {interest}
              </span>
            ))
          ) : (
            <span className="tag">No interests added yet</span>
          )}
        </div>
      </div>

      <div className="student-card-footer">
        <div className="student-availability">
          <span>Availability</span>
          <strong>{student.availability || "Flexible"}</strong>
        </div>

        <div className="student-card-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onViewProfile(student)}
          >
            View profile
          </button>

          {status === "none" && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={connectionActionLoading === student.id}
              onClick={() => onConnect(student.id)}
            >
              {connectionActionLoading === student.id ? "Sending..." : "Connect"}
            </button>
          )}

          {status === "sent" && (
            <button type="button" className="btn btn-tint btn-sm" disabled>
              Pending
            </button>
          )}

          {status === "received" && (
            <button
              type="button"
              className="btn btn-lime btn-sm"
              onClick={() => onOpenConnections?.()}
            >
              Respond
            </button>
          )}

          {status === "connected" && (
            <button
              type="button"
              className="btn btn-tint btn-sm"
              onClick={() => onMessage(student)}
            >
              <MessageIcon size={14} />
              Message
            </button>
          )}

          {status === "declined" && (
            <button type="button" className="btn btn-secondary btn-sm" disabled>
              <CheckIcon size={13} />
              Declined
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
