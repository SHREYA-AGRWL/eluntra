export default function ProjectSettingsPanel({
  deadlineDraft,
  minDate,
  updatingDeadline,
  deletingProject,
  onDeadlineChange,
  onResetDeadline,
  onSaveDeadline,
  onRequestDelete,
}) {
  return (
    <div className="projects-owner-controls">
      <div className="projects-section-heading">
        <h3>Project settings</h3>
        <span>Owner controls</span>
      </div>

      <label>
        Application deadline
        <input
          type="date"
          value={deadlineDraft}
          min={minDate}
          onChange={(e) => onDeadlineChange(e.target.value)}
        />
      </label>

      <div className="projects-form-actions">
        <button
          className="btn btn-secondary btn-sm"
          disabled={updatingDeadline}
          onClick={onResetDeadline}
        >
          Reset
        </button>
        <button
          className="btn btn-primary btn-sm"
          disabled={updatingDeadline}
          onClick={onSaveDeadline}
        >
          {updatingDeadline ? "Saving..." : "Save deadline"}
        </button>
        <button
          className="btn btn-danger btn-sm"
          disabled={deletingProject}
          onClick={onRequestDelete}
        >
          {deletingProject ? "Deleting..." : "Delete project"}
        </button>
      </div>
    </div>
  );
}
