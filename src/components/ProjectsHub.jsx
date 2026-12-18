import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../supabase";
import ConfirmModal from "./ConfirmModal";
import Modal from "./Modal";
import ProjectCard from "./ProjectCard";
import ProjectSettingsPanel from "./ProjectSettingsPanel";
import { ArrowRightIcon, CloseIcon, FolderIcon, SearchIcon } from "./Icons";

const CATEGORIES = [
  "All projects",
  "Web & Apps",
  "AI & Data",
  "Research",
  "Design",
  "Hardware",
  "Other",
];

const TIMELINES = [
  "1–2 weeks",
  "1 month",
  "2–3 months",
  "Ongoing",
  "Flexible",
];

const WORK_MODES = ["Remote", "Hybrid", "On campus"];

const TABS = [
  ["explore", "Explore"],
  ["mine", "My projects"],
  ["saved", "Saved"],
  ["applications", "My applications"],
];

const EMPTY_FORM = {
  title: "",
  summary: "",
  description: "",
  category: "Web & Apps",
  timeline: "Flexible",
  mode: "Remote",
  applicationDeadline: "",
  roleTitle: "Teammate",
  spots: "1",
  skills: "",
};

const niceDate = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

function getLocalToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const TODAY = getLocalToday();

export default function ProjectsHub({ userId, onDiscover }) {
  const [projects, setProjects] = useState([]);
  const [roles, setRoles] = useState([]);
  const [applications, setApplications] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All projects");
  const [tab, setTab] = useState("explore");
  const [selected, setSelected] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [applyingRole, setApplyingRole] = useState(null);
  const [pitch, setPitch] = useState("");
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const [deadlineDraft, setDeadlineDraft] = useState("");
  const [updatingDeadline, setUpdatingDeadline] = useState(false);
  const [deletingProject, setDeletingProject] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const [projectResult, roleResult, applicationResult, bookmarkResult] =
      await Promise.all([
        supabase
          .from("projects")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("project_roles")
          .select("*")
          .order("created_at", { ascending: true }),
        supabase
          .from("project_applications")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("project_bookmarks")
          .select("project_id")
          .eq("user_id", userId),
      ]);
    const failed = [
      projectResult,
      roleResult,
      applicationResult,
      bookmarkResult,
    ].find((r) => r.error);
    if (failed) setError(failed.error.message);
    setProjects(projectResult.data || []);
    setRoles(roleResult.data || []);
    setApplications(applicationResult.data || []);
    setBookmarks((bookmarkResult.data || []).map((b) => b.project_id));
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const visibleProjects = useMemo(
    () =>
      projects.filter((project) => {
        const matchesTab =
          tab === "mine"
            ? project.owner_id === userId
            : tab === "saved"
              ? bookmarks.includes(project.id)
              : true;
        const matchesCategory =
          category === "All projects" || project.category === category;
        const skillText = (project.required_skills || []).join(" ");
        const text =
          `${project.title} ${project.summary} ${project.description} ${skillText}`
            .toLowerCase();
        return (
          matchesTab && matchesCategory && text.includes(query.toLowerCase())
        );
      }),
    [projects, tab, category, query, bookmarks, userId]
  );

  const createProject = async (event) => {
    event.preventDefault();
    const invalidTitle = !form.title.trim() || form.title.trim().length < 3;
    const invalidSummary = form.summary.trim().length < 10;
    const invalidDesc =
      !form.description.trim() || form.description.trim().length < 30;
    if (invalidTitle || invalidSummary || invalidDesc || !form.roleTitle.trim()) {
      setError(
        "Please check the title (3+ characters), summary (10+), " +
          "description (30+) and first role."
      );
      return;
    }
    setSaving(true);
    setError("");
    const requiredSkills = form.skills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const { data, error: createError } = await supabase
      .from("projects")
      .insert({
        owner_id: userId,
        title: form.title.trim(),
        summary: form.summary.trim(),
        description: form.description.trim(),
        category: form.category,
        timeline: form.timeline,
        mode: form.mode,
        status: "recruiting",
        required_skills: requiredSkills,
        application_deadline: form.applicationDeadline || null,
      })
      .select()
      .single();
    if (createError) {
      setError(createError.message);
      setSaving(false);
      return;
    }
    const { error: roleError } = await supabase.from("project_roles").insert({
      project_id: data.id,
      role_title: form.roleTitle.trim(),
      required_skills: requiredSkills,
      spots_total: Math.max(1, Number(form.spots) || 1),
      spots_filled: 0,
      is_open: true,
    });
    if (roleError) {
      setError(
        `Project created, but its role could not be added: ${roleError.message}`
      );
    } else {
      setNotice("Your project is live and open for collaborators.");
      setShowCreate(false);
      setForm(EMPTY_FORM);
    }
    await load();
    setSaving(false);
  };

  const saveDeadline = async () => {
    if (!selected) return;
    setUpdatingDeadline(true);
    setError("");
    const { data, error: updateError } = await supabase
      .from("projects")
      .update({
        application_deadline: deadlineDraft || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", selected.id)
      .eq("owner_id", userId)
      .select()
      .single();
    if (updateError) {
      setError(updateError.message);
    } else {
      setProjects((old) => old.map((p) => (p.id === data.id ? data : p)));
      setSelected(data);
      setNotice("Application deadline updated.");
    }
    setUpdatingDeadline(false);
  };

  const confirmDeleteProject = async () => {
    setConfirmDeleteOpen(false);
    if (!selected || selected.owner_id !== userId) return;
    setDeletingProject(true);
    setError("");
    const { error: deleteError } = await supabase
      .from("projects")
      .delete()
      .eq("id", selected.id)
      .eq("owner_id", userId);
    if (deleteError) {
      setError(deleteError.message);
    } else {
      setProjects((old) => old.filter((p) => p.id !== selected.id));
      setRoles((old) => old.filter((r) => r.project_id !== selected.id));
      setApplications((old) => old.filter((a) => a.project_id !== selected.id));
      setBookmarks((old) => old.filter((id) => id !== selected.id));
      setSelected(null);
      setNotice("Project deleted.");
    }
    setDeletingProject(false);
  };

  const isDeadlinePassed = (project) =>
    Boolean(project.application_deadline && project.application_deadline < TODAY);

  const toggleBookmark = async (projectId) => {
    setBusyId(projectId);
    const saved = bookmarks.includes(projectId);
    const result = saved
      ? await supabase
          .from("project_bookmarks")
          .delete()
          .eq("project_id", projectId)
          .eq("user_id", userId)
      : await supabase
          .from("project_bookmarks")
          .insert({ project_id: projectId, user_id: userId });
    if (result.error) {
      setError(result.error.message);
    } else {
      setBookmarks((old) =>
        saved ? old.filter((id) => id !== projectId) : [...old, projectId]
      );
    }
    setBusyId("");
  };

  const submitApplication = async (event) => {
    event.preventDefault();
    if (!applyingRole || !pitch.trim()) return;
    if (selected && isDeadlinePassed(selected)) {
      setError("The application deadline for this project has passed.");
      return;
    }
    setBusyId(applyingRole.id);
    const { error: applyError } = await supabase
      .from("project_applications")
      .insert({
        project_id: applyingRole.project_id,
        role_id: applyingRole.id,
        applicant_id: userId,
        pitch: pitch.trim(),
        status: "pending",
      });
    if (applyError) {
      setError(applyError.message);
    } else {
      setNotice("Application submitted. The project owner can now review it.");
      setApplyingRole(null);
      setPitch("");
      await load();
    }
    setBusyId("");
  };

  const reviewApplication = async (application, status) => {
    setBusyId(application.id);
    const { error: reviewError } = await supabase
      .from("project_applications")
      .update({ status })
      .eq("id", application.id);
    if (reviewError) {
      setError(reviewError.message);
    } else {
      setNotice(`Application ${status}.`);
      await load();
    }
    setBusyId("");
  };

  const respondToInvitation = async (application, status) => {
    if (!["accepted", "rejected"].includes(status)) return;
    setBusyId(application.id);
    setError("");
    const { error: responseError } = await supabase
      .from("project_applications")
      .update({ status })
      .eq("id", application.id)
      .eq("applicant_id", userId)
      .eq("status", "invited");
    if (responseError) {
      setError(responseError.message);
    } else {
      setNotice(
        status === "accepted"
          ? "You joined the project team."
          : "Invitation declined."
      );
      await load();
    }
    setBusyId("");
  };

  const projectRoles = (projectId) =>
    roles.filter((role) => role.project_id === projectId);

  const projectApplications = (projectId) =>
    applications.filter((app) => app.project_id === projectId);

  const countOpenSpots = (roleList) =>
    roleList
      .filter((r) => r.is_open)
      .reduce((sum, r) => sum + Math.max(0, r.spots_total - r.spots_filled), 0);

  const ownApplications = applications.filter(
    (app) => app.applicant_id === userId && !app.invited_by
  );
  const ownInvitations = applications.filter(
    (app) => app.applicant_id === userId && app.invited_by
  );
  const ownParticipation = [...ownApplications, ...ownInvitations].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );

  const selectedRoles = selected ? projectRoles(selected.id) : [];
  const selectedApps = selected ? projectApplications(selected.id) : [];
  const selectedIsOwner = Boolean(selected && selected.owner_id === userId);
  const deleteDescription = selected
    ? `Delete "${selected.title}"? This permanently removes its roles, ` +
      "applications, and bookmarks."
    : "";

  const updateForm = (patch) => setForm({ ...form, ...patch });

  return (
    <div className="projects-hub animate-in">
      <section className="projects-hub-hero">
        <div>
          <span className="projects-eyebrow">THE COLLABORATION EXCHANGE</span>
          <h2>
            Ideas become real
            <br />
            <span>when teams come together.</span>
          </h2>
          <p>
            Discover student-led builds, find a role that fits your strengths,
            or bring your own idea to life.
          </p>
          <div className="projects-hero-actions">
            <button
              className="btn btn-primary"
              onClick={() => setShowCreate(true)}
            >
              ＋ Create a project
            </button>
            <button className="btn btn-secondary" onClick={onDiscover}>
              Find collaborators <ArrowRightIcon size={15} />
            </button>
          </div>
        </div>

        <div className="projects-hero-stat">
          <span>YOUR CONTRIBUTION</span>
          <strong>{ownApplications.length.toString().padStart(2, "0")}</strong>
          <small>Applications sent</small>
          <div className="projects-stat-line" />
        </div>
      </section>

      <div className="projects-heading-row">
        <div>
          <span className="projects-eyebrow">STUDENT-LED BUILDS</span>
          <h2>Projects Hub</h2>
          <p>Find something worth building together.</p>
        </div>
        <button
          className="btn btn-primary projects-create-top"
          onClick={() => setShowCreate(true)}
        >
          ＋ Post a project
        </button>
      </div>

      <div className="projects-toolbar">
        <div className="projects-tabs">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              className={tab === id ? "is-active" : ""}
              onClick={() => setTab(id)}
            >
              {label}
              {id === "applications" && ownParticipation.length > 0
                ? ` · ${ownParticipation.length}`
                : ""}
            </button>
          ))}
        </div>

        <label className="projects-search">
          <SearchIcon size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, skills, ideas..."
          />
        </label>
      </div>

      {tab !== "applications" && (
        <div className="projects-categories">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              className={category === item ? "is-active" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      {notice && (
        <div className="projects-notice">
          {notice}
          <button onClick={() => setNotice("")} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}
      {error && <div className="projects-error">{error}</div>}

      {tab === "applications" ? (
        <section className="projects-applications-list">
          <div className="projects-section-heading">
            <h3>Your applications and invitations</h3>
            <span>{ownParticipation.length} total</span>
          </div>

          {ownParticipation.length === 0 ? (
            <div className="projects-empty">
              <FolderIcon size={25} />
              <h3>No applications or invitations yet</h3>
              <p>
                When you apply to a role or a project owner invites you, it will
                appear here.
              </p>
              <button
                className="btn btn-secondary"
                onClick={() => setTab("explore")}
              >
                Explore projects
              </button>
            </div>
          ) : (
            ownParticipation.map((app) => {
              const project = projects.find((p) => p.id === app.project_id);
              const role = roles.find((r) => r.id === app.role_id);
              const isInvitation = Boolean(app.invited_by);
              const statusLabel =
                isInvitation && app.status === "accepted"
                  ? "Joined"
                  : isInvitation && app.status === "rejected"
                    ? "Declined"
                    : app.status;

              return (
                <article className="projects-application-row" key={app.id}>
                  <div>
                    <strong>{project?.title || "Project"}</strong>
                    <p>
                      {role?.role_title || "Team role"} ·{" "}
                      {isInvitation ? "Invitation" : "Applied"}{" "}
                      {niceDate(app.created_at)}
                    </p>
                  </div>

                  {isInvitation && app.status === "invited" ? (
                    <div className="projects-review-actions">
                      <button
                        className="btn btn-secondary btn-sm"
                        disabled={busyId === app.id}
                        onClick={() => respondToInvitation(app, "rejected")}
                      >
                        Decline
                      </button>
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={busyId === app.id}
                        onClick={() => respondToInvitation(app, "accepted")}
                      >
                        {busyId === app.id ? "Saving..." : "Accept invitation"}
                      </button>
                    </div>
                  ) : (
                    <span className={`projects-status status-${app.status}`}>
                      {statusLabel}
                    </span>
                  )}
                </article>
              );
            })
          )}
        </section>
      ) : loading ? (
        <div className="projects-empty">Loading projects...</div>
      ) : visibleProjects.length === 0 ? (
        <div className="projects-empty">
          <FolderIcon size={28} />
          <h3>
            {tab === "mine"
              ? "You haven't posted a project yet"
              : tab === "saved"
                ? "No saved projects yet"
                : "No projects match this search"}
          </h3>
          <p>
            {tab === "mine"
              ? "Share an idea and invite other students to join your team."
              : "Try another search or explore a different category."}
          </p>
          {tab === "mine" && (
            <button
              className="btn btn-primary"
              onClick={() => setShowCreate(true)}
            >
              Create your first project
            </button>
          )}
        </div>
      ) : (
        <div className="projects-card-grid">
          {visibleProjects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              openSpots={countOpenSpots(projectRoles(project.id))}
              isSaved={bookmarks.includes(project.id)}
              isClosed={isDeadlinePassed(project)}
              busyId={busyId}
              niceDate={niceDate}
              onToggleBookmark={toggleBookmark}
              onSelect={(item) => {
                setSelected(item);
                setDeadlineDraft(item.application_deadline || "");
              }}
            />
          ))}
        </div>
      )}

      {selected && (
        <Modal
          open={Boolean(selected)}
          onClose={() => setSelected(null)}
          className="projects-detail-modal"
          labelledBy="project-detail-title"
        >
          <button
            className="projects-modal-close"
            onClick={() => setSelected(null)}
            aria-label="Close"
          >
            <CloseIcon size={18} />
          </button>

          <span className="projects-eyebrow">
            {selected.category} · {selected.mode || "Remote"}
          </span>
          <h2 id="project-detail-title">{selected.title}</h2>
          <p className="projects-detail-summary">{selected.summary}</p>
          <p className="projects-detail-description">{selected.description}</p>

          <div className="project-card-skills">
            {(selected.required_skills || []).map((skill) => (
              <span key={skill}>{skill}</span>
            ))}
          </div>

          <div className="projects-detail-facts">
            <span>
              <small>Timeline</small>
              <strong>{selected.timeline || "Flexible"}</strong>
            </span>
            <span>
              <small>Posted</small>
              <strong>{niceDate(selected.created_at)}</strong>
            </span>
            <span>
              <small>Apply by</small>
              <strong>
                {selected.application_deadline
                  ? niceDate(selected.application_deadline)
                  : "No deadline"}
              </strong>
            </span>
            <span>
              <small>Team openings</small>
              <strong>{countOpenSpots(selectedRoles)}</strong>
            </span>
          </div>

          <div className="projects-section-heading">
            <h3>Open roles</h3>
            <span>{selectedRoles.length} roles</span>
          </div>

          {selectedRoles.length === 0 ? (
            <p className="projects-muted">The owner hasn't added roles yet.</p>
          ) : (
            selectedRoles.map((role) => {
              const alreadyApplied = applications.some(
                (a) => a.role_id === role.id && a.applicant_id === userId
              );
              const skillsText =
                (role.required_skills || []).join(", ") || "Skills open";
              const applyDisabled =
                !role.is_open ||
                role.spots_filled >= role.spots_total ||
                isDeadlinePassed(selected) ||
                selected.status !== "recruiting";

              return (
                <div className="projects-role-row" key={role.id}>
                  <div>
                    <strong>{role.role_title}</strong>
                    <p>
                      {role.spots_filled}/{role.spots_total} spots filled ·{" "}
                      {skillsText}
                    </p>
                  </div>
                  {selectedIsOwner ? (
                    <span className="projects-muted">Your role</span>
                  ) : alreadyApplied ? (
                    <span className="projects-status status-pending">
                      Applied
                    </span>
                  ) : (
                    <button
                      className="btn btn-secondary btn-sm"
                      disabled={applyDisabled}
                      onClick={() => setApplyingRole(role)}
                    >
                      Apply
                    </button>
                  )}
                </div>
              );
            })
          )}

          {selectedIsOwner && (
            <ProjectSettingsPanel
              deadlineDraft={deadlineDraft}
              minDate={TODAY}
              updatingDeadline={updatingDeadline}
              deletingProject={deletingProject}
              onDeadlineChange={setDeadlineDraft}
              onResetDeadline={() =>
                setDeadlineDraft(selected.application_deadline || "")
              }
              onSaveDeadline={saveDeadline}
              onRequestDelete={() => setConfirmDeleteOpen(true)}
            />
          )}

          {selectedIsOwner && (
            <div className="projects-owner-apps">
              <div className="projects-section-heading">
                <h3>Applications</h3>
                <span>{selectedApps.length}</span>
              </div>
              {selectedApps.length === 0 ? (
                <p className="projects-muted">
                  No applications yet. Share your project to attract teammates.
                </p>
              ) : (
                selectedApps.map((app) => (
                  <div className="projects-role-row" key={app.id}>
                    <div>
                      <strong>{app.pitch}</strong>
                      <p>
                        {app.status} · {niceDate(app.created_at)}
                      </p>
                    </div>
                    {app.status === "pending" && (
                      <div className="projects-review-actions">
                        <button
                          className="btn btn-secondary btn-sm"
                          disabled={busyId === app.id}
                          onClick={() => reviewApplication(app, "rejected")}
                        >
                          Decline
                        </button>
                        <button
                          className="btn btn-primary btn-sm"
                          disabled={busyId === app.id}
                          onClick={() => reviewApplication(app, "accepted")}
                        >
                          Accept
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </Modal>
      )}

      {applyingRole && (
        <div className="projects-modal-backdrop">
          <form className="projects-create-modal" onSubmit={submitApplication}>
            <button
              type="button"
              className="projects-modal-close"
              onClick={() => setApplyingRole(null)}
              aria-label="Close"
            >
              <CloseIcon size={18} />
            </button>
            <span className="projects-eyebrow">JOIN THE TEAM</span>
            <h2>Apply for {applyingRole.role_title}</h2>
            <p>Introduce yourself and explain what you can contribute.</p>
            <textarea
              required
              minLength={20}
              maxLength={1200}
              rows={5}
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              placeholder="Hi! I'd love to contribute because..."
            />
            <div className="projects-form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setApplyingRole(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                disabled={busyId === applyingRole.id || pitch.trim().length < 20}
              >
                {busyId === applyingRole.id
                  ? "Sending..."
                  : "Submit application"}
              </button>
            </div>
          </form>
        </div>
      )}

      {showCreate && (
        <div className="projects-modal-backdrop">
          <form className="projects-create-modal" onSubmit={createProject}>
            <button
              type="button"
              className="projects-modal-close"
              onClick={() => setShowCreate(false)}
              aria-label="Close"
            >
              <CloseIcon size={18} />
            </button>
            <span className="projects-eyebrow">START SOMETHING MEANINGFUL</span>
            <h2>Post a project</h2>
            <p>
              Give your idea a clear brief and tell students how they can
              contribute.
            </p>

            <label>
              Project title
              <input
                required
                maxLength={90}
                value={form.title}
                onChange={(e) => updateForm({ title: e.target.value })}
                placeholder="e.g. Campus sustainability tracker"
              />
            </label>

            <label>
              Short summary
              <input
                required
                minLength={10}
                maxLength={180}
                value={form.summary}
                onChange={(e) => updateForm({ summary: e.target.value })}
                placeholder="What are you building?"
              />
            </label>

            <label>
              Project description
              <textarea
                required
                minLength={30}
                rows={4}
                value={form.description}
                onChange={(e) => updateForm({ description: e.target.value })}
                placeholder="The problem, approach, and goal..."
              />
            </label>

            <div className="projects-form-grid">
              <label>
                Category
                <select
                  value={form.category}
                  onChange={(e) => updateForm({ category: e.target.value })}
                >
                  {CATEGORIES.slice(1).map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label>
                Timeline
                <select
                  value={form.timeline}
                  onChange={(e) => updateForm({ timeline: e.target.value })}
                >
                  {TIMELINES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label>
                Application deadline
                <input
                  type="date"
                  min={TODAY}
                  value={form.applicationDeadline}
                  onChange={(e) =>
                    updateForm({ applicationDeadline: e.target.value })
                  }
                />
              </label>

              <label>
                Work mode
                <select
                  value={form.mode}
                  onChange={(e) => updateForm({ mode: e.target.value })}
                >
                  {WORK_MODES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label>
                First role
                <input
                  required
                  value={form.roleTitle}
                  onChange={(e) => updateForm({ roleTitle: e.target.value })}
                  placeholder="e.g. Frontend developer"
                />
              </label>

              <label>
                Open spots
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={form.spots}
                  onChange={(e) => updateForm({ spots: e.target.value })}
                />
              </label>

              <label>
                Required skills
                <input
                  value={form.skills}
                  onChange={(e) => updateForm({ skills: e.target.value })}
                  placeholder="React, Python, Figma"
                />
              </label>
            </div>

            <div className="projects-form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowCreate(false)}
              >
                Cancel
              </button>
              <button className="btn btn-primary" disabled={saving}>
                {saving ? "Publishing..." : "Publish project"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={confirmDeleteOpen}
        title="Delete project?"
        description={deleteDescription}
        confirmLabel="Delete project"
        destructive
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={confirmDeleteProject}
      />
    </div>
  );
}
