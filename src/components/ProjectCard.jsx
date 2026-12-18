import { ArrowRightIcon } from "./Icons";

export default function ProjectCard({
  project,
  index,
  openSpots,
  isSaved,
  isClosed,
  busyId,
  niceDate,
  onToggleBookmark,
  onSelect,
}) {
  const statusClass = isClosed ? "status-rejected" : "status-recruiting";
  const statusLabel = isClosed
    ? "Applications closed"
    : project.status || "recruiting";
  const deadlineLabel = isClosed ? "Deadline passed" : "Apply by";
  const spotLabel = openSpots === 1 ? "spot" : "spots";

  return (
    <article className="project-hub-card">
      <div className={`project-card-art art-${index % 4}`}>
        <span>{project.category}</span>
        <button
          aria-label={isSaved ? "Remove saved project" : "Save project"}
          disabled={busyId === project.id}
          onClick={() => onToggleBookmark(project.id)}
        >
          {isSaved ? "★" : "☆"}
        </button>
        <div className="project-art-mark">
          {String(index + 1).padStart(2, "0")}
        </div>
      </div>

      <div className="project-card-content">
        <div className="project-card-meta">
          <span className={`projects-status ${statusClass}`}>
            {statusLabel}
          </span>
          <span>{project.mode || "Remote"}</span>
        </div>

        <h3>{project.title}</h3>
        <p>{project.summary}</p>

        <div className="project-card-skills">
          {(project.required_skills || []).slice(0, 4).map((skill) => (
            <span key={skill}>{skill}</span>
          ))}
        </div>

        {project.application_deadline && (
          <p className="project-deadline-label">
            {deadlineLabel} · {niceDate(project.application_deadline)}
          </p>
        )}

        <div className="project-card-footer">
          <span>
            {openSpots} open {spotLabel}
          </span>
          <button onClick={() => onSelect(project)}>
            View project <ArrowRightIcon size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}
