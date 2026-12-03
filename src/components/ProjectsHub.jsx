import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../supabase";
import { ArrowRightIcon, SearchIcon, FolderIcon, CloseIcon } from "./Icons";

const CATEGORIES = ["All projects", "Web & Apps", "AI & Data", "Research", "Design", "Hardware", "Other"];
const EMPTY_FORM = { title: "", summary: "", description: "", category: "Web & Apps", timeline: "Flexible", mode: "Remote", applicationDeadline: "", roleTitle: "Teammate", spots: "1", skills: "" };
const niceDate = (value) => new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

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

  const load = useCallback(async () => {
    setLoading(true); setError("");
    const [projectResult, roleResult, applicationResult, bookmarkResult] = await Promise.all([
      supabase.from("projects").select("*").order("created_at", { ascending: false }),
      supabase.from("project_roles").select("*").order("created_at", { ascending: true }),
      supabase.from("project_applications").select("*").order("created_at", { ascending: false }),
      supabase.from("project_bookmarks").select("project_id").eq("user_id", userId),
    ]);
    const failed = [projectResult, roleResult, applicationResult, bookmarkResult].find((r) => r.error);
    if (failed) setError(failed.error.message);
    setProjects(projectResult.data || []); setRoles(roleResult.data || []);
    setApplications(applicationResult.data || []); setBookmarks((bookmarkResult.data || []).map((b) => b.project_id));
    setLoading(false);
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  const visibleProjects = useMemo(() => projects.filter((project) => {
    const matchesTab = tab === "mine" ? project.owner_id === userId : tab === "saved" ? bookmarks.includes(project.id) : true;
    const matchesCategory = category === "All projects" || project.category === category;
    const text = `${project.title} ${project.summary} ${project.description} ${(project.required_skills || []).join(" ")}`.toLowerCase();
    return matchesTab && matchesCategory && text.includes(query.toLowerCase());
  }), [projects, tab, category, query, bookmarks, userId]);

  const createProject = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || form.title.trim().length < 3 || form.summary.trim().length < 10 || !form.description.trim() || form.description.trim().length < 30 || !form.roleTitle.trim()) { setError("Please check the title (3+ characters), summary (10+), description (30+) and first role."); return; }
    setSaving(true); setError("");
    const requiredSkills = form.skills.split(",").map((s) => s.trim()).filter(Boolean);
    const { data, error: createError } = await supabase.from("projects").insert({
      owner_id: userId, title: form.title.trim(), summary: form.summary.trim(), description: form.description.trim(),
      category: form.category, timeline: form.timeline, mode: form.mode, status: "recruiting", required_skills: requiredSkills,
      application_deadline: form.applicationDeadline || null,
    }).select().single();
    if (createError) { setError(createError.message); setSaving(false); return; }
    const { error: roleError } = await supabase.from("project_roles").insert({
      project_id: data.id, role_title: form.roleTitle.trim(), required_skills: requiredSkills,
      spots_total: Math.max(1, Number(form.spots) || 1), spots_filled: 0, is_open: true,
    });
    if (roleError) setError(`Project created, but its role could not be added: ${roleError.message}`);
    else { setNotice("Your project is live and open for collaborators."); setShowCreate(false); setForm(EMPTY_FORM); }
    await load(); setSaving(false);
  };

  const saveDeadline = async () => {
    if (!selected) return;
    setUpdatingDeadline(true); setError("");
    const { data, error: updateError } = await supabase.from("projects").update({ application_deadline: deadlineDraft || null, updated_at: new Date().toISOString() }).eq("id", selected.id).eq("owner_id", userId).select().single();
    if (updateError) setError(updateError.message);
    else { setProjects((old) => old.map((p) => p.id === data.id ? data : p)); setSelected(data); setNotice("Application deadline updated."); }
    setUpdatingDeadline(false);
  };

  const deleteProject = async () => {
    if (!selected || selected.owner_id !== userId) return;
    const confirmed = window.confirm(`Delete “${selected.title}”? This permanently removes its roles, applications and bookmarks.`);
    if (!confirmed) return;
    setDeletingProject(true); setError("");
    const { error: deleteError } = await supabase.from("projects").delete().eq("id", selected.id).eq("owner_id", userId);
    if (deleteError) setError(deleteError.message);
    else { setProjects((old) => old.filter((p) => p.id !== selected.id)); setRoles((old) => old.filter((r) => r.project_id !== selected.id)); setApplications((old) => old.filter((a) => a.project_id !== selected.id)); setBookmarks((old) => old.filter((id) => id !== selected.id)); setSelected(null); setNotice("Project deleted."); }
    setDeletingProject(false);
  };

  const isDeadlinePassed = (project) => project.application_deadline && new Date(`${project.application_deadline}T23:59:59`) < new Date();

  const toggleBookmark = async (projectId) => {
    setBusyId(projectId);
    const saved = bookmarks.includes(projectId);
    const result = saved
      ? await supabase.from("project_bookmarks").delete().eq("project_id", projectId).eq("user_id", userId)
      : await supabase.from("project_bookmarks").insert({ project_id: projectId, user_id: userId });
    if (result.error) setError(result.error.message);
    else setBookmarks((old) => saved ? old.filter((id) => id !== projectId) : [...old, projectId]);
    setBusyId("");
  };

  const submitApplication = async (event) => {
    event.preventDefault();
    if (!applyingRole || !pitch.trim()) return;
    if (selected && isDeadlinePassed(selected)) { setError("The application deadline for this project has passed."); return; }
    setBusyId(applyingRole.id);
    const { error: applyError } = await supabase.from("project_applications").insert({
      project_id: applyingRole.project_id, role_id: applyingRole.id, applicant_id: userId, pitch: pitch.trim(), status: "pending",
    });
    if (applyError) setError(applyError.message);
    else { setNotice("Application submitted. The project owner can now review it."); setApplyingRole(null); setPitch(""); await load(); }
    setBusyId("");
  };

  const reviewApplication = async (application, status) => {
    setBusyId(application.id);
    const { error: reviewError } = await supabase.from("project_applications").update({ status, reviewed_at: new Date().toISOString() }).eq("id", application.id);
    if (reviewError) setError(reviewError.message);
    else { setNotice(`Application ${status}.`); await load(); }
    setBusyId("");
  };

  const projectRoles = (projectId) => roles.filter((role) => role.project_id === projectId);
  const projectApplications = (projectId) => applications.filter((app) => app.project_id === projectId);
  const ownApplications = applications.filter((app) => app.applicant_id === userId);

  return (
    <div className="projects-hub animate-in">
      <section className="projects-hub-hero">
        <div><span className="projects-eyebrow">THE COLLABORATION EXCHANGE</span><h2>Ideas become real<br /><span>when teams come together.</span></h2>
          <p>Discover student-led builds, find a role that fits your strengths, or bring your own idea to life.</p>
          <div className="projects-hero-actions"><button className="btn btn-primary" onClick={() => setShowCreate(true)}>＋ Create a project</button><button className="btn btn-secondary" onClick={onDiscover}>Find collaborators <ArrowRightIcon size={15} /></button></div>
        </div>
        <div className="projects-hero-stat"><span>YOUR CONTRIBUTION</span><strong>{ownApplications.length.toString().padStart(2, "0")}</strong><small>Applications sent</small><div className="projects-stat-line" /></div>
      </section>

      <div className="projects-heading-row"><div><span className="projects-eyebrow">STUDENT-LED BUILDS</span><h2>Projects Hub</h2><p>Find something worth building together.</p></div><button className="btn btn-primary projects-create-top" onClick={() => setShowCreate(true)}>＋ Post a project</button></div>
      <div className="projects-toolbar"><div className="projects-tabs">{[["explore", "Explore"], ["mine", "My projects"], ["saved", "Saved"], ["applications", "My applications"]].map(([id, label]) => <button key={id} className={tab === id ? "is-active" : ""} onClick={() => setTab(id)}>{label}{id === "applications" && ownApplications.length > 0 ? ` · ${ownApplications.length}` : ""}</button>)}</div>
        <label className="projects-search"><SearchIcon size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects, skills, ideas..." /></label>
      </div>
      {tab !== "applications" && <div className="projects-categories">{CATEGORIES.map((item) => <button key={item} className={category === item ? "is-active" : ""} onClick={() => setCategory(item)}>{item}</button>)}</div>}
      {notice && <div className="projects-notice">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss">×</button></div>}
      {error && <div className="projects-error">{error}</div>}

      {tab === "applications" ? <section className="projects-applications-list"><div className="projects-section-heading"><h3>Your applications</h3><span>{ownApplications.length} submitted</span></div>
        {ownApplications.length === 0 ? <div className="projects-empty"><FolderIcon size={25} /><h3>No applications yet</h3><p>When you apply to join a project, you can track its status here.</p><button className="btn btn-secondary" onClick={() => setTab("explore")}>Explore projects</button></div> : ownApplications.map((app) => { const project = projects.find((p) => p.id === app.project_id); const role = roles.find((r) => r.id === app.role_id); return <article className="projects-application-row" key={app.id}><div><strong>{project?.title || "Project"}</strong><p>{role?.role_title || "Team role"} · Applied {niceDate(app.created_at)}</p></div><span className={`projects-status status-${app.status}`}>{app.status}</span></article>; })}
      </section> : loading ? <div className="projects-empty">Loading projects...</div> : visibleProjects.length === 0 ? <div className="projects-empty"><FolderIcon size={28} /><h3>{tab === "mine" ? "You haven't posted a project yet" : tab === "saved" ? "No saved projects yet" : "No projects match this search"}</h3><p>{tab === "mine" ? "Share an idea and invite other students to join your team." : "Try another search or explore a different category."}</p>{tab === "mine" && <button className="btn btn-primary" onClick={() => setShowCreate(true)}>Create your first project</button>}</div> : <div className="projects-card-grid">{visibleProjects.map((project, index) => { const projectIsMine = project.owner_id === userId; const roleList = projectRoles(project.id); const openSpots = roleList.filter((r) => r.is_open).reduce((sum, r) => sum + Math.max(0, r.spots_total - r.spots_filled), 0); return <article className="project-hub-card" key={project.id}>
        <div className={`project-card-art art-${index % 4}`}><span>{project.category}</span><button aria-label={bookmarks.includes(project.id) ? "Remove saved project" : "Save project"} disabled={busyId === project.id} onClick={() => toggleBookmark(project.id)}>{bookmarks.includes(project.id) ? "★" : "☆"}</button><div className="project-art-mark">{String(index + 1).padStart(2, "0")}</div></div>
        <div className="project-card-content"><div className="project-card-meta"><span className={`projects-status ${isDeadlinePassed(project) ? "status-rejected" : "status-recruiting"}`}>{isDeadlinePassed(project) ? "Applications closed" : project.status || "recruiting"}</span><span>{project.mode || "Remote"}</span></div><h3>{project.title}</h3><p>{project.summary}</p><div className="project-card-skills">{(project.required_skills || []).slice(0, 4).map((skill) => <span key={skill}>{skill}</span>)}</div>{project.application_deadline && <p className="project-deadline-label">{isDeadlinePassed(project) ? "Deadline passed" : "Apply by"} · {niceDate(project.application_deadline)}</p>}<div className="project-card-footer"><span>{openSpots} open {openSpots === 1 ? "spot" : "spots"}</span><button onClick={() => { setSelected(project); setDeadlineDraft(project.application_deadline || ""); }}>View project <ArrowRightIcon size={14} /></button></div></div>
      </article>; })}</div>}

      {selected && <div className="projects-modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelected(null); }}><section className="projects-detail-modal" role="dialog" aria-modal="true" aria-label={`${selected.title} details`}><button className="projects-modal-close" onClick={() => setSelected(null)} aria-label="Close"><CloseIcon size={18} /></button><span className="projects-eyebrow">{selected.category} · {selected.mode || "Remote"}</span><h2>{selected.title}</h2><p className="projects-detail-summary">{selected.summary}</p><p className="projects-detail-description">{selected.description}</p><div className="project-card-skills">{(selected.required_skills || []).map((skill) => <span key={skill}>{skill}</span>)}</div><div className="projects-detail-facts"><span><small>Timeline</small><strong>{selected.timeline || "Flexible"}</strong></span><span><small>Posted</small><strong>{niceDate(selected.created_at)}</strong></span><span><small>Apply by</small><strong>{selected.application_deadline ? niceDate(selected.application_deadline) : "No deadline"}</strong></span><span><small>Team openings</small><strong>{projectRoles(selected.id).filter((r) => r.is_open).reduce((n, r) => n + Math.max(0, r.spots_total - r.spots_filled), 0)}</strong></span></div>
        <div className="projects-section-heading"><h3>Open roles</h3><span>{projectRoles(selected.id).length} roles</span></div>{projectRoles(selected.id).length === 0 ? <p className="projects-muted">The owner hasn't added roles yet.</p> : projectRoles(selected.id).map((role) => { const alreadyApplied = applications.some((a) => a.role_id === role.id && a.applicant_id === userId); return <div className="projects-role-row" key={role.id}><div><strong>{role.role_title}</strong><p>{role.spots_filled}/{role.spots_total} spots filled · {(role.required_skills || []).join(", ") || "Skills open"}</p></div>{selected.owner_id === userId ? <span className="projects-muted">Your role</span> : alreadyApplied ? <span className="projects-status status-pending">Applied</span> : <button className="btn btn-secondary btn-sm" disabled={!role.is_open || role.spots_filled >= role.spots_total || isDeadlinePassed(selected) || selected.status !== "recruiting"} onClick={() => setApplyingRole(role)}>Apply</button>}</div>; })}
        {selected.owner_id === userId && <div className="projects-owner-controls">
          <div className="projects-section-heading"><h3>Project settings</h3><span>Owner controls</span></div>
          <label>Application deadline<input type="date" value={deadlineDraft} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setDeadlineDraft(e.target.value)} /></label>
          <div className="projects-form-actions"><button className="btn btn-secondary btn-sm" disabled={updatingDeadline} onClick={() => setDeadlineDraft(selected.application_deadline || "")}>Reset</button><button className="btn btn-primary btn-sm" disabled={updatingDeadline} onClick={saveDeadline}>{updatingDeadline ? "Saving..." : "Save deadline"}</button><button className="btn btn-danger btn-sm" disabled={deletingProject} onClick={deleteProject}>{deletingProject ? "Deleting..." : "Delete project"}</button></div>
        </div>}
        {selected.owner_id === userId && <div className="projects-owner-apps"><div className="projects-section-heading"><h3>Applications</h3><span>{projectApplications(selected.id).length}</span></div>{projectApplications(selected.id).length === 0 ? <p className="projects-muted">No applications yet. Share your project to attract teammates.</p> : projectApplications(selected.id).map((app) => <div className="projects-role-row" key={app.id}><div><strong>{app.pitch}</strong><p>{app.status} · {niceDate(app.created_at)}</p></div>{app.status === "pending" && <div className="projects-review-actions"><button className="btn btn-secondary btn-sm" disabled={busyId === app.id} onClick={() => reviewApplication(app, "rejected")}>Decline</button><button className="btn btn-primary btn-sm" disabled={busyId === app.id} onClick={() => reviewApplication(app, "accepted")}>Accept</button></div>}</div>)}</div>}
      </section></div>}

      {applyingRole && <div className="projects-modal-backdrop"><form className="projects-create-modal" onSubmit={submitApplication}><button type="button" className="projects-modal-close" onClick={() => setApplyingRole(null)} aria-label="Close"><CloseIcon size={18} /></button><span className="projects-eyebrow">JOIN THE TEAM</span><h2>Apply for {applyingRole.role_title}</h2><p>Introduce yourself and explain what you can contribute.</p><textarea required minLength={20} maxLength={1200} rows={5} value={pitch} onChange={(e) => setPitch(e.target.value)} placeholder="Hi! I'd love to contribute because..." /><div className="projects-form-actions"><button type="button" className="btn btn-secondary" onClick={() => setApplyingRole(null)}>Cancel</button><button className="btn btn-primary" disabled={busyId === applyingRole.id || pitch.trim().length < 20}>{busyId === applyingRole.id ? "Sending..." : "Submit application"}</button></div></form></div>}

      {showCreate && <div className="projects-modal-backdrop"><form className="projects-create-modal" onSubmit={createProject}><button type="button" className="projects-modal-close" onClick={() => setShowCreate(false)} aria-label="Close"><CloseIcon size={18} /></button><span className="projects-eyebrow">START SOMETHING MEANINGFUL</span><h2>Post a project</h2><p>Give your idea a clear brief and tell students how they can contribute.</p>
        <label>Project title<input required maxLength={90} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Campus sustainability tracker" /></label>
        <label>Short summary<input required minLength={10} maxLength={180} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="What are you building?" /></label>
        <label>Project description<textarea required minLength={30} rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="The problem, your approach, and what you hope to achieve..." /></label>
        <div className="projects-form-grid"><label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATEGORIES.slice(1).map((item) => <option key={item}>{item}</option>)}</select></label><label>Timeline<select value={form.timeline} onChange={(e) => setForm({ ...form, timeline: e.target.value })}>{["1–2 weeks", "1 month", "2–3 months", "Ongoing", "Flexible"].map((item) => <option key={item}>{item}</option>)}</select></label><label>Application deadline<input type="date" min={new Date().toISOString().slice(0, 10)} value={form.applicationDeadline} onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })} /></label><label>Work mode<select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>{["Remote", "Hybrid", "On campus"].map((item) => <option key={item}>{item}</option>)}</select></label><label>First role<input required value={form.roleTitle} onChange={(e) => setForm({ ...form, roleTitle: e.target.value })} placeholder="e.g. Frontend developer" /></label><label>Open spots<input type="number" min="1" max="20" value={form.spots} onChange={(e) => setForm({ ...form, spots: e.target.value })} /></label><label>Required skills<input value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="React, Python, Figma" /></label></div>
        <div className="projects-form-actions"><button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button><button className="btn btn-primary" disabled={saving}>{saving ? "Publishing..." : "Publish project"}</button></div>
      </form></div>}
    </div>
  );
}
