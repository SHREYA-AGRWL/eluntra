import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../supabase";
import "./ShowcaseHub.css";

const TYPES = ["progress", "milestone", "launch", "achievement", "challenge"];
const LABELS = { progress: "Progress update", milestone: "Milestone", launch: "Launch", achievement: "Achievement", challenge: "Challenge" };
const dateLabel = (value) => new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

export default function ShowcaseHub({ userId }) {
  const [projects, setProjects] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [comments, setComments] = useState({});
  const [reactions, setReactions] = useState({});
  const [profiles, setProfiles] = useState({});
  const [teamProjectIds, setTeamProjectIds] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [milestoneDraft, setMilestoneDraft] = useState({ project_id: "", title: "", description: "", target_date: "" });
  const [milestoneBusy, setMilestoneBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProject, setSelectedProject] = useState("all");
  const [showComposer, setShowComposer] = useState(false);
  const [draft, setDraft] = useState({ project_id: "", title: "", content: "", update_type: "progress" });
  const [files, setFiles] = useState([]);
  const [posting, setPosting] = useState(false);
  const [commentDrafts, setCommentDrafts] = useState({});
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    const [p, u, m] = await Promise.all([
      supabase.from("projects").select("id,title,owner_id,category,status").order("created_at", { ascending: false }),
      supabase.from("project_updates").select("*").order("created_at", { ascending: false }),
      supabase.from("project_milestones").select("*").order("created_at", { ascending: false }),
    ]);
    if (p.error || u.error || m.error) setError((p.error || u.error || m.error).message);
    setMilestones(m.data || []);
    const projectRows = p.data || [];
    const updateRows = u.data || [];
    const { data: memberships, error: membershipError } = await supabase
      .from("project_applications")
      .select("project_id")
      .eq("applicant_id", userId)
      .eq("status", "accepted");
    if (membershipError) setError(membershipError.message);
    setTeamProjectIds((memberships || []).map((item) => item.project_id));
    setProjects(projectRows); setUpdates(updateRows);
    const ids = updateRows.map((x) => x.id);
    if (ids.length) {
      const [c, r] = await Promise.all([
        supabase.from("project_update_comments").select("*").in("update_id", ids).order("created_at", { ascending: true }),
        supabase.from("project_update_reactions").select("*").in("update_id", ids),
      ]);
      if (c.error || r.error) setError((c.error || r.error).message);
      const groupedComments = {};
      (c.data || []).forEach((item) => { (groupedComments[item.update_id] ||= []).push(item); });
      const groupedReactions = {};
      (r.data || []).forEach((item) => { (groupedReactions[item.update_id] ||= []).push(item); });
      setComments(groupedComments); setReactions(groupedReactions);
      const authorIds = [...new Set([...updateRows.map((x) => x.author_id), ...(c.data || []).map((x) => x.user_id)])];
      if (authorIds.length) {
        const { data: people } = await supabase.from("profiles").select("id,name,college,branch").in("id", authorIds);
        setProfiles(Object.fromEntries((people || []).map((person) => [person.id, person])));
      }
    } else { setComments({}); setReactions({}); setProfiles({}); }
    setLoading(false);
  }, [userId]);

  useEffect(() => { load(); }, [load]);
  const myProjects = useMemo(
    () => projects.filter((project) => project.owner_id === userId || teamProjectIds.includes(project.id)),
    [projects, userId, teamProjectIds]
  );
  const filtered = useMemo(() => updates.filter((u) => selectedProject === "all" || u.project_id === selectedProject), [updates, selectedProject]);

  async function publish(event) {
    event.preventDefault();
    if (!draft.project_id || draft.title.trim().length < 3 || draft.content.trim().length < 5) return;
    setPosting(true); setError("");
    try {
      const uploaded = [];
      for (const file of files) {
        const safeName = `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const path = `${draft.project_id}/${safeName}`;
        const { error: uploadError } = await supabase.storage.from("project-showcase").upload(path, file, { upsert: false });
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from("project-showcase").getPublicUrl(path);
        uploaded.push(data.publicUrl);
      }
      const { error: insertError } = await supabase.from("project_updates").insert({ ...draft, author_id: userId, images: uploaded });
      if (insertError) throw insertError;
      setDraft({ project_id: "", title: "", content: "", update_type: "progress" }); setFiles([]); setShowComposer(false); await load();
    } catch (e) { setError(e.message || "Could not publish update."); }
    finally { setPosting(false); }
  }

  async function addMilestone(event) {
    event.preventDefault();
    if (!milestoneDraft.project_id || milestoneDraft.title.trim().length < 3) return;
    setMilestoneBusy(true);
    const { error: e } = await supabase.from("project_milestones").insert({ ...milestoneDraft, title: milestoneDraft.title.trim(), description: milestoneDraft.description.trim(), created_by: userId });
    if (e) setError(e.message); else { setMilestoneDraft({ project_id: "", title: "", description: "", target_date: "" }); await load(); }
    setMilestoneBusy(false);
  }

  async function reportUpdate(updateId) {
    const reason = window.prompt("Why are you reporting this project update?");
    if (!reason || !reason.trim()) return;
    const { error: e } = await supabase.from("content_reports").insert({ reporter_id: userId, target_type: "project_update", target_id: updateId, reason: reason.trim() });
    if (e) setError(e.message); else setError("Report submitted to the ELUNTRA admin team.");
  }

  async function toggleReaction(updateId) {
    setBusy(updateId);
    const existing = (reactions[updateId] || []).find((r) => r.user_id === userId);
    const result = existing
      ? await supabase.from("project_update_reactions").delete().eq("id", existing.id)
      : await supabase.from("project_update_reactions").insert({ update_id: updateId, user_id: userId, reaction: "like" });
    if (result.error) setError(result.error.message); else await load();
    setBusy("");
  }

  async function addComment(updateId, event) {
    event.preventDefault(); const content = (commentDrafts[updateId] || "").trim(); if (!content) return;
    setBusy(updateId);
    const { error: e } = await supabase.from("project_update_comments").insert({ update_id: updateId, user_id: userId, content });
    if (e) setError(e.message); else { setCommentDrafts((v) => ({ ...v, [updateId]: "" })); await load(); }
    setBusy("");
  }

  const projectName = (id) => projects.find((p) => p.id === id)?.title || "Project";
  const personName = (id) => profiles[id]?.name || "ELUNTRA member";

  return <main className="showcase-page animate-in">
    <section className="showcase-hero">
      <div><span className="showcase-kicker">BUILD IN PUBLIC · ELUNTRA</span><h2>Ideas in motion.</h2><p>Follow what student teams are building. Share progress, celebrate milestones, and learn from each other.</p></div>
      <button className="btn btn-primary" onClick={() => setShowComposer(true)} disabled={!myProjects.length}>＋ Share progress</button>
    </section>
    {!myProjects.length && <div className="showcase-hint">To publish an update, create a project first or become an accepted member of a project team. You can still explore updates below.</div>}
    {!!myProjects.length && <form className="showcase-milestone-form" onSubmit={addMilestone}><div><strong>Project milestones</strong><p>Track important goals and team achievements over time.</p></div><select required value={milestoneDraft.project_id} onChange={(e) => setMilestoneDraft((v) => ({ ...v, project_id: e.target.value }))}><option value="">Choose your project</option>{myProjects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select><input required minLength={3} maxLength={120} placeholder="Milestone title" value={milestoneDraft.title} onChange={(e) => setMilestoneDraft((v) => ({ ...v, title: e.target.value }))}/><input placeholder="Short description (optional)" maxLength={500} value={milestoneDraft.description} onChange={(e) => setMilestoneDraft((v) => ({ ...v, description: e.target.value }))}/><input aria-label="Target date" type="date" value={milestoneDraft.target_date} onChange={(e) => setMilestoneDraft((v) => ({ ...v, target_date: e.target.value }))}/><button className="btn btn-secondary" disabled={milestoneBusy || !milestoneDraft.project_id}>{milestoneBusy ? "Saving…" : "＋ Add milestone"}</button></form>}
    {!!milestones.length && <section className="showcase-milestones"><div><h3>Milestone timeline</h3><p>Progress markers shared by project teams.</p></div><div className="showcase-milestone-list">{milestones.filter((m) => selectedProject === "all" || m.project_id === selectedProject).map((m) => <article key={m.id}><span>{dateLabel(m.created_at)}</span><strong>{m.title}</strong><p>{projectName(m.project_id)}{m.target_date ? ` · Target ${dateLabel(m.target_date)}` : ""}</p>{m.description && <small>{m.description}</small>}</article>)}</div></section>}
    <div className="showcase-toolbar"><div><h3>Project & startup updates</h3><p>{filtered.length} updates from the community</p></div><select value={selectedProject} onChange={(e) => setSelectedProject(e.target.value)}><option value="all">All projects</option>{projects.map((p) => <option value={p.id} key={p.id}>{p.title}</option>)}</select></div>
    {error && <div className="showcase-error">{error}</div>}
    {loading ? <div className="showcase-empty">Loading project updates…</div> : !filtered.length ? <div className="showcase-empty"><span>✳</span><h3>No progress updates yet</h3><p>When teams share their work, updates will appear here.</p></div> : <div className="showcase-feed">{filtered.map((update) => {
      const project = projects.find((p) => p.id === update.project_id);
      const updateComments = comments[update.id] || []; const updateReactions = reactions[update.id] || [];
      const liked = updateReactions.some((r) => r.user_id === userId);
      return <article className="showcase-post" key={update.id}>
        <div className="showcase-post-top"><div className="showcase-avatar">{personName(update.author_id).slice(0,1).toUpperCase()}</div><div className="showcase-author"><strong>{personName(update.author_id)}</strong><span>{profiles[update.author_id]?.college || "Student builder"} · {dateLabel(update.created_at)}</span></div><span className="showcase-type">{LABELS[update.update_type] || "Update"}</span></div>
        <div className="showcase-project-line"><span>PROJECT</span><strong>{projectName(update.project_id)}</strong>{project?.status && <em>{project.status.replaceAll("_", " ")}</em>}</div>
        <h3>{update.title}</h3><p className="showcase-post-copy">{update.content}</p>
        {!!(update.images || []).length && <div className={`showcase-images ${update.images.length === 1 ? "single" : ""}`}>{update.images.map((url, i) => <a href={url} target="_blank" rel="noreferrer" key={`${url}-${i}`}><img src={url} alt={`Project update ${i+1}`} loading="lazy" /></a>)}</div>}
        <div className="showcase-post-stats"><span>{updateReactions.length} reactions</span><span>{updateComments.length} comments</span></div>
        <div className="showcase-actions"><button className={liked ? "is-liked" : ""} disabled={busy === update.id} onClick={() => toggleReaction(update.id)}>{liked ? "♥ Liked" : "♡ Like"}</button><span>↳ Comment</span><button type="button" onClick={() => reportUpdate(update.id)}>Report</button></div>
        <div className="showcase-comments">{updateComments.filter((c) => !c.parent_id).map((comment) => <div className="showcase-comment" key={comment.id}><strong>{personName(comment.user_id)}</strong><p>{comment.content}</p>{updateComments.filter((reply) => reply.parent_id === comment.id).map((reply) => <div className="showcase-reply" key={reply.id}><strong>{personName(reply.user_id)}</strong><p>{reply.content}</p></div>)}</div>)}
          <form onSubmit={(e) => addComment(update.id, e)} className="showcase-comment-form"><input value={commentDrafts[update.id] || ""} onChange={(e) => setCommentDrafts((v) => ({ ...v, [update.id]: e.target.value }))} placeholder="Add a thoughtful comment…" maxLength={2000} /><button disabled={busy === update.id || !(commentDrafts[update.id] || "").trim()}>Post</button></form>
        </div>
      </article>;
    })}</div>}
    {showComposer && <div className="showcase-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowComposer(false); }}><form className="showcase-composer" onSubmit={publish}><button type="button" className="showcase-close" onClick={() => setShowComposer(false)}>×</button><span className="showcase-kicker">BUILD IN PUBLIC</span><h2>Share a project update</h2><label>Project<select required value={draft.project_id} onChange={(e) => setDraft((v) => ({ ...v, project_id: e.target.value }))}><option value="">Choose a project</option>{myProjects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label><label>Update type<select value={draft.update_type} onChange={(e) => setDraft((v) => ({ ...v, update_type: e.target.value }))}>{TYPES.map((t) => <option value={t} key={t}>{LABELS[t]}</option>)}</select></label><label>Headline<input required minLength={3} maxLength={120} value={draft.title} onChange={(e) => setDraft((v) => ({ ...v, title: e.target.value }))} placeholder="What changed since your last update?" /></label><label>Tell the community<textarea required minLength={5} maxLength={5000} rows={5} value={draft.content} onChange={(e) => setDraft((v) => ({ ...v, content: e.target.value }))} placeholder="Share what you built, learned, shipped, or need help with…" /></label><label>Images <span className="showcase-muted">(up to 5, 8 MB each)</span><input type="file" accept="image/*" multiple onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0,5).filter((f) => f.size <= 8*1024*1024))} /></label>{files.length > 0 && <p className="showcase-muted">{files.length} image(s) selected</p>}<div className="showcase-composer-actions"><button type="button" className="btn btn-secondary" onClick={() => setShowComposer(false)}>Cancel</button><button className="btn btn-primary" disabled={posting || !draft.project_id}>{posting ? "Publishing…" : "Publish update"}</button></div></form></div>}
  </main>;
}
