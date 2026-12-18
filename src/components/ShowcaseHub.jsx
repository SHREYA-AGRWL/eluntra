import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../supabase";
import { Avatar } from "./BrandLogo";
import ConfirmModal from "./ConfirmModal";
import { CloseIcon, MessageIcon } from "./Icons";
import "./ShowcaseHub.css";

const TYPES = ["progress", "milestone", "launch", "achievement", "challenge"];
const LABELS = {
  progress: "Progress update",
  milestone: "Milestone",
  launch: "Launch",
  achievement: "Achievement",
  challenge: "Challenge",
};

const dateLabel = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export default function ShowcaseHub({ userId }) {
  const [projects, setProjects] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [comments, setComments] = useState({});
  const [reactions, setReactions] = useState({});
  const [profiles, setProfiles] = useState({});
  const [teamProjectIds, setTeamProjectIds] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [milestoneDraft, setMilestoneDraft] = useState({
    project_id: "",
    title: "",
    description: "",
    target_date: "",
  });
  const [milestoneBusy, setMilestoneBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedProject, setSelectedProject] = useState("all");
  const [showComposer, setShowComposer] = useState(false);
  const [draft, setDraft] = useState({
    project_id: "",
    title: "",
    content: "",
    update_type: "progress",
  });
  const [files, setFiles] = useState([]);
  const [posting, setPosting] = useState(false);
  const [commentDrafts, setCommentDrafts] = useState({});
  const [replyDrafts, setReplyDrafts] = useState({});
  const [replyingTo, setReplyingTo] = useState(null);
  const [reportingUpdateId, setReportingUpdateId] = useState(null);
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    const [p, u, m] = await Promise.all([
      supabase
        .from("projects")
        .select("id,title,owner_id,category,status")
        .order("created_at", { ascending: false }),
      supabase
        .from("project_updates")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("project_milestones")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    if (p.error || u.error || m.error) {
      setError((p.error || u.error || m.error).message);
    }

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
    setProjects(projectRows);
    setUpdates(updateRows);

    const ids = updateRows.map((item) => item.id);
    if (ids.length) {
      const [c, r] = await Promise.all([
        supabase
          .from("project_update_comments")
          .select("*")
          .in("update_id", ids)
          .order("created_at", { ascending: true }),
        supabase
          .from("project_update_reactions")
          .select("*")
          .in("update_id", ids),
      ]);

      if (c.error || r.error) setError((c.error || r.error).message);

      const groupedComments = {};
      (c.data || []).forEach((item) => {
        (groupedComments[item.update_id] ||= []).push(item);
      });

      const groupedReactions = {};
      (r.data || []).forEach((item) => {
        (groupedReactions[item.update_id] ||= []).push(item);
      });

      setComments(groupedComments);
      setReactions(groupedReactions);

      const authorIds = [
        ...new Set([
          ...updateRows.map((item) => item.author_id),
          ...(c.data || []).map((item) => item.user_id),
        ]),
      ];

      if (authorIds.length) {
        const { data: people } = await supabase
          .from("profiles")
          .select("id,name,college,branch,avatar_id")
          .in("id", authorIds);
        setProfiles(
          Object.fromEntries((people || []).map((person) => [person.id, person]))
        );
      }
    } else {
      setComments({});
      setReactions({});
      setProfiles({});
    }

    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const myProjects = useMemo(
    () =>
      projects.filter(
        (project) =>
          project.owner_id === userId || teamProjectIds.includes(project.id)
      ),
    [projects, userId, teamProjectIds]
  );

  const filtered = useMemo(
    () =>
      updates.filter(
        (update) =>
          selectedProject === "all" || update.project_id === selectedProject
      ),
    [updates, selectedProject]
  );

  async function publish(event) {
    event.preventDefault();
    if (
      !draft.project_id ||
      draft.title.trim().length < 3 ||
      draft.content.trim().length < 5
    ) {
      return;
    }

    setPosting(true);
    setError("");
    setNotice("");

    try {
      const uploaded = [];
      for (const file of files) {
        const safeName = `${crypto.randomUUID()}-${file.name.replace(
          /[^a-zA-Z0-9._-]/g,
          "_"
        )}`;
        const path = `${draft.project_id}/${safeName}`;
        const { error: uploadError } = await supabase.storage
          .from("project-showcase")
          .upload(path, file, { upsert: false });
        if (uploadError) throw uploadError;
        const { data } = supabase.storage
          .from("project-showcase")
          .getPublicUrl(path);
        uploaded.push(data.publicUrl);
      }

      const { error: insertError } = await supabase
        .from("project_updates")
        .insert({ ...draft, author_id: userId, images: uploaded });
      if (insertError) throw insertError;

      setDraft({
        project_id: "",
        title: "",
        content: "",
        update_type: "progress",
      });
      setFiles([]);
      setShowComposer(false);
      setNotice("Update published.");
      await load();
    } catch (e) {
      setError(e.message || "Could not publish update.");
    } finally {
      setPosting(false);
    }
  }

  async function addMilestone(event) {
    event.preventDefault();
    if (!milestoneDraft.project_id || milestoneDraft.title.trim().length < 3) {
      return;
    }

    setMilestoneBusy(true);
    setError("");
    setNotice("");

    const { error: insertError } = await supabase
      .from("project_milestones")
      .insert({
        ...milestoneDraft,
        title: milestoneDraft.title.trim(),
        description: milestoneDraft.description.trim(),
        created_by: userId,
      });

    if (insertError) {
      setError(insertError.message);
    } else {
      setMilestoneDraft({
        project_id: "",
        title: "",
        description: "",
        target_date: "",
      });
      setNotice("Milestone added.");
      await load();
    }

    setMilestoneBusy(false);
  }

  async function submitReport(reason) {
    const updateId = reportingUpdateId;
    setReportingUpdateId(null);
    if (!updateId) return;

    setError("");
    setNotice("");
    const { error: reportError } = await supabase
      .from("content_reports")
      .insert({
        reporter_id: userId,
        target_type: "project_update",
        target_id: updateId,
        reason,
      });

    if (reportError) setError(reportError.message);
    else setNotice("Report submitted to the admin team.");
  }

  async function toggleReaction(updateId) {
    setBusy(updateId);
    const existing = (reactions[updateId] || []).find(
      (reaction) => reaction.user_id === userId
    );
    const result = existing
      ? await supabase
          .from("project_update_reactions")
          .delete()
          .eq("id", existing.id)
      : await supabase
          .from("project_update_reactions")
          .insert({ update_id: updateId, user_id: userId, reaction: "like" });

    if (result.error) setError(result.error.message);
    else await load();
    setBusy("");
  }

  async function addComment(updateId, event, parentId = null) {
    event.preventDefault();
    const raw = parentId ? replyDrafts[parentId] : commentDrafts[updateId];
    const content = (raw || "").trim();
    if (!content) return;

    setBusy(updateId);
    const payload = { update_id: updateId, user_id: userId, content };
    if (parentId) payload.parent_id = parentId;

    const { error: commentError } = await supabase
      .from("project_update_comments")
      .insert(payload);

    if (commentError) {
      setError(commentError.message);
    } else {
      if (parentId) {
        setReplyDrafts((prev) => ({ ...prev, [parentId]: "" }));
        setReplyingTo(null);
      } else {
        setCommentDrafts((prev) => ({ ...prev, [updateId]: "" }));
      }
      await load();
    }
    setBusy("");
  }

  const projectName = (id) =>
    projects.find((project) => project.id === id)?.title || "Project";
  const personName = (id) => profiles[id]?.name || "Eluntra member";

  return (
    <div className="showcase-page animate-in">
      <section className="showcase-community-projects">
        <div className="showcase-community-heading">
          <div>
            <h3>Active projects</h3>
            <p>Follow what student teams are building across the network.</p>
          </div>
          {!!myProjects.length && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowComposer(true)}
            >
              Share update
            </button>
          )}
        </div>

        {projects.length ? (
          <div className="showcase-community-grid">
            {projects.slice(0, 6).map((project) => (
              <article className="showcase-community-card" key={project.id}>
                <span>{project.category || "Student project"}</span>
                <strong>{project.title}</strong>
                <small>
                  {project.status?.replaceAll("_", " ") || "Open to collaboration"}
                </small>
              </article>
            ))}
          </div>
        ) : (
          <p className="showcase-community-empty">
            No active projects are listed yet. Create one in Projects to get started.
          </p>
        )}
      </section>

      {!myProjects.length && (
        <div className="showcase-hint">
          Create a project or join a team to post progress updates and milestones.
        </div>
      )}

      {!!myProjects.length && (
        <form className="showcase-milestone-form" onSubmit={addMilestone}>
          <div>
            <strong>Add a milestone</strong>
            <p>Track key deliverables and target dates for your team.</p>
          </div>
          <select
            required
            value={milestoneDraft.project_id}
            onChange={(event) =>
              setMilestoneDraft((prev) => ({
                ...prev,
                project_id: event.target.value,
              }))
            }
          >
            <option value="">Choose your project</option>
            {myProjects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </select>
          <input
            required
            minLength={3}
            maxLength={120}
            placeholder="Milestone title"
            value={milestoneDraft.title}
            onChange={(event) =>
              setMilestoneDraft((prev) => ({
                ...prev,
                title: event.target.value,
              }))
            }
          />
          <input
            placeholder="Short description (optional)"
            maxLength={500}
            value={milestoneDraft.description}
            onChange={(event) =>
              setMilestoneDraft((prev) => ({
                ...prev,
                description: event.target.value,
              }))
            }
          />
          <input
            aria-label="Target date"
            type="date"
            value={milestoneDraft.target_date}
            onChange={(event) =>
              setMilestoneDraft((prev) => ({
                ...prev,
                target_date: event.target.value,
              }))
            }
          />
          <button
            className="btn btn-secondary"
            disabled={milestoneBusy || !milestoneDraft.project_id}
          >
            {milestoneBusy ? "Saving..." : "Add milestone"}
          </button>
        </form>
      )}

      {!!milestones.length && (
        <section className="showcase-milestones">
          <div>
            <h3>Milestone timeline</h3>
            <p>Progress markers shared by project teams.</p>
          </div>
          <div className="showcase-milestone-list">
            {milestones
              .filter(
                (milestone) =>
                  selectedProject === "all" ||
                  milestone.project_id === selectedProject
              )
              .map((milestone) => (
                <article key={milestone.id}>
                  <span>{dateLabel(milestone.created_at)}</span>
                  <strong>{milestone.title}</strong>
                  <p>
                    {projectName(milestone.project_id)}
                    {milestone.target_date
                      ? ` · Target ${dateLabel(milestone.target_date)}`
                      : ""}
                  </p>
                  {milestone.description && <small>{milestone.description}</small>}
                </article>
              ))}
          </div>
        </section>
      )}

      <div className="showcase-toolbar">
        <div>
          <h3>Project updates</h3>
          <p>
            {filtered.length} {filtered.length === 1 ? "update" : "updates"}
          </p>
        </div>
        <select
          aria-label="Filter updates by project"
          value={selectedProject}
          onChange={(event) => setSelectedProject(event.target.value)}
        >
          <option value="all">All projects</option>
          {projects.map((project) => (
            <option value={project.id} key={project.id}>
              {project.title}
            </option>
          ))}
        </select>
      </div>

      {notice && (
        <div className="showcase-notice" role="status">
          {notice}
        </div>
      )}
      {error && (
        <div className="showcase-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="showcase-empty">Loading project updates...</div>
      ) : !filtered.length ? (
        <div className="showcase-empty">
          <h3>No updates yet</h3>
          <p>
            {myProjects.length
              ? "Share your first milestone or progress update with the network."
              : "Updates from student project teams will appear here."}
          </p>
          {!!myProjects.length && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowComposer(true)}
            >
              Share your first update
            </button>
          )}
        </div>
      ) : (
        <div className="showcase-feed">
          {filtered.map((update) => {
            const project = projects.find((p) => p.id === update.project_id);
            const author = profiles[update.author_id];
            const updateComments = comments[update.id] || [];
            const updateReactions = reactions[update.id] || [];
            const liked = updateReactions.some((r) => r.user_id === userId);
            const commentInputId = `comment-${update.id}`;

            return (
              <article className="showcase-post" key={update.id}>
                <div className="showcase-post-top">
                  <Avatar
                    name={personName(update.author_id)}
                    seed={update.author_id}
                    avatarId={author?.avatar_id}
                    size={38}
                    radius={10}
                  />
                  <div className="showcase-author">
                    <strong>{personName(update.author_id)}</strong>
                    <span>
                      {author?.college || "Student builder"} ·{" "}
                      {dateLabel(update.created_at)}
                    </span>
                  </div>
                  <span className="showcase-type">
                    {LABELS[update.update_type] || "Update"}
                  </span>
                </div>

                <div className="showcase-project-line">
                  <span>Project</span>
                  <strong>{projectName(update.project_id)}</strong>
                  {project?.status && (
                    <em>{project.status.replaceAll("_", " ")}</em>
                  )}
                </div>

                <h3>{update.title}</h3>
                <p className="showcase-post-copy">{update.content}</p>

                {!!(update.images || []).length && (
                  <div
                    className={`showcase-images ${
                      update.images.length === 1 ? "single" : ""
                    }`}
                  >
                    {update.images.map((url, index) => (
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        key={`${url}-${index}`}
                      >
                        <img
                          src={url}
                          alt={`${update.title} attachment ${index + 1}`}
                          loading="lazy"
                          width={800}
                          height={450}
                        />
                      </a>
                    ))}
                  </div>
                )}

                <div className="showcase-post-stats">
                  <span>
                    {updateReactions.length}{" "}
                    {updateReactions.length === 1 ? "reaction" : "reactions"}
                  </span>
                  <span>
                    {updateComments.length}{" "}
                    {updateComments.length === 1 ? "comment" : "comments"}
                  </span>
                </div>

                <div className="showcase-actions">
                  <button
                    type="button"
                    className={liked ? "is-liked" : ""}
                    disabled={busy === update.id}
                    onClick={() => toggleReaction(update.id)}
                  >
                    {liked ? "Liked" : "Like"}
                  </button>
                  <button
                    type="button"
                    onClick={() => document.getElementById(commentInputId)?.focus()}
                  >
                    <MessageIcon size={14} />
                    Comment
                  </button>
                  <button
                    type="button"
                    className="showcase-report-btn"
                    onClick={() => setReportingUpdateId(update.id)}
                  >
                    Report
                  </button>
                </div>

                <div className="showcase-comments">
                  {updateComments
                    .filter((comment) => !comment.parent_id)
                    .map((comment) => (
                      <div className="showcase-comment" key={comment.id}>
                        <div className="showcase-comment-head">
                          <strong>{personName(comment.user_id)}</strong>
                          <button
                            type="button"
                            className="showcase-reply-trigger"
                            onClick={() =>
                              setReplyingTo((current) =>
                                current === comment.id ? null : comment.id
                              )
                            }
                          >
                            Reply
                          </button>
                        </div>
                        <p>{comment.content}</p>

                        {updateComments
                          .filter((reply) => reply.parent_id === comment.id)
                          .map((reply) => (
                            <div className="showcase-reply" key={reply.id}>
                              <strong>{personName(reply.user_id)}</strong>
                              <p>{reply.content}</p>
                            </div>
                          ))}

                        {replyingTo === comment.id && (
                          <form
                            className="showcase-comment-form showcase-reply-form"
                            onSubmit={(event) =>
                              addComment(update.id, event, comment.id)
                            }
                          >
                            <input
                              value={replyDrafts[comment.id] || ""}
                              onChange={(event) =>
                                setReplyDrafts((prev) => ({
                                  ...prev,
                                  [comment.id]: event.target.value,
                                }))
                              }
                              placeholder={`Reply to ${personName(comment.user_id)}...`}
                              maxLength={2000}
                              autoFocus
                            />
                            <button
                              type="submit"
                              disabled={
                                busy === update.id ||
                                !(replyDrafts[comment.id] || "").trim()
                              }
                            >
                              Reply
                            </button>
                          </form>
                        )}
                      </div>
                    ))}

                  <form
                    onSubmit={(event) => addComment(update.id, event)}
                    className="showcase-comment-form"
                  >
                    <input
                      id={commentInputId}
                      value={commentDrafts[update.id] || ""}
                      onChange={(event) =>
                        setCommentDrafts((prev) => ({
                          ...prev,
                          [update.id]: event.target.value,
                        }))
                      }
                      placeholder="Write a comment..."
                      maxLength={2000}
                    />
                    <button
                      type="submit"
                      disabled={
                        busy === update.id ||
                        !(commentDrafts[update.id] || "").trim()
                      }
                    >
                      Post
                    </button>
                  </form>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {showComposer && (
        <div
          className="showcase-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowComposer(false);
          }}
        >
          <form className="showcase-composer" onSubmit={publish}>
            <button
              type="button"
              className="showcase-close"
              onClick={() => setShowComposer(false)}
              aria-label="Close update composer"
            >
              <CloseIcon size={18} />
            </button>
            <h2>Share a project update</h2>
            <label>
              Project
              <select
                required
                value={draft.project_id}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, project_id: event.target.value }))
                }
              >
                <option value="">Choose a project</option>
                {myProjects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Update type
              <select
                value={draft.update_type}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, update_type: event.target.value }))
                }
              >
                {TYPES.map((type) => (
                  <option value={type} key={type}>
                    {LABELS[type]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Headline
              <input
                required
                minLength={3}
                maxLength={120}
                value={draft.title}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, title: event.target.value }))
                }
                placeholder="What changed since your last update?"
              />
            </label>
            <label>
              Details
              <textarea
                required
                minLength={5}
                maxLength={5000}
                rows={5}
                value={draft.content}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, content: event.target.value }))
                }
                placeholder="Share what you built, learned, shipped, or need help with..."
              />
            </label>
            <label>
              Images <span className="showcase-muted">(up to 5, 8 MB each)</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(event) =>
                  setFiles(
                    Array.from(event.target.files || [])
                      .slice(0, 5)
                      .filter((file) => file.size <= 8 * 1024 * 1024)
                  )
                }
              />
            </label>
            {files.length > 0 && (
              <p className="showcase-muted">{files.length} image(s) selected</p>
            )}
            <div className="showcase-composer-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowComposer(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                disabled={posting || !draft.project_id}
              >
                {posting ? "Publishing..." : "Publish update"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(reportingUpdateId)}
        title="Report project update"
        description="Tell the admin team why this update should be reviewed."
        mode="prompt"
        inputLabel="Reason"
        inputPlaceholder="Describe the issue..."
        confirmLabel="Submit report"
        onCancel={() => setReportingUpdateId(null)}
        onConfirm={submitReport}
      />
    </div>
  );
}
