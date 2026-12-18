import { useCallback, useEffect, useState } from "react";
import { supabase } from "../supabase";
import ConfirmModal from "./ConfirmModal";
import "./AdminDashboard.css";

const STAT_LABELS = {
  students: "Students",
  events: "Events",
  projects: "Projects",
  updates: "Project updates",
  reports: "Reports",
};

const shortId = (value) => (value ? String(value).slice(0, 8) : "unknown");

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    students: 0,
    events: 0,
    projects: 0,
    updates: 0,
    reports: 0,
  });
  const [reports, setReports] = useState([]);
  const [events, setEvents] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [busy, setBusy] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingRemoval, setPendingRemoval] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const tables = [
      "profiles",
      "campus_events",
      "projects",
      "project_updates",
      "content_reports",
    ];
    const counts = await Promise.all(
      tables.map((table) =>
        supabase.from(table).select("id", { count: "exact", head: true })
      )
    );
    const failed = counts.find((item) => item.error);
    if (failed) setError(failed.error.message);

    setStats({
      students: counts[0].count || 0,
      events: counts[1].count || 0,
      projects: counts[2].count || 0,
      updates: counts[3].count || 0,
      reports: counts[4].count || 0,
    });

    const [r, e, u] = await Promise.all([
      supabase
        .from("content_reports")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("campus_events")
        .select("id,title,type,start_date,created_by")
        .order("created_at", { ascending: false })
        .limit(30),
      supabase
        .from("project_updates")
        .select("id,title,project_id,author_id,created_at,update_type")
        .order("created_at", { ascending: false })
        .limit(30),
    ]);

    if (r.error || e.error || u.error) {
      setError((r.error || e.error || u.error).message);
    }

    setReports(r.data || []);
    setEvents(e.data || []);
    setUpdates(u.data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function resolveReport(report) {
    setBusy(report.id);
    const { error: updateError } = await supabase
      .from("content_reports")
      .update({
        status: "reviewed",
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", report.id);

    if (updateError) setError(updateError.message);
    else await load();
    setBusy("");
  }

  async function confirmRemoveContent() {
    if (!pendingRemoval) return;
    const { kind, id } = pendingRemoval;
    setPendingRemoval(null);
    setBusy(id);

    const table = kind === "event" ? "campus_events" : "project_updates";
    const { error: deleteError } = await supabase
      .from(table)
      .delete()
      .eq("id", id);

    if (deleteError) setError(deleteError.message);
    else await load();
    setBusy("");
  }

  return (
    <div className="admin-dashboard animate-in">
      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}

      <section className="admin-stat-grid" aria-label="Platform metrics">
        {Object.entries(stats).map(([key, value]) => (
          <article key={key}>
            <span>{STAT_LABELS[key] || key}</span>
            <strong>{loading ? "—" : value.toLocaleString()}</strong>
          </article>
        ))}
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h3>Content reports</h3>
            <p>Review items flagged by students.</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={load}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {!reports.length ? (
          <p className="admin-muted">No reports in the queue.</p>
        ) : (
          reports.map((report) => (
            <article className="admin-row" key={report.id}>
              <div>
                <strong>
                  {String(report.target_type || "item").replaceAll("_", " ")} ·{" "}
                  {report.reason}
                </strong>
                <p>{report.details || "No additional details provided."}</p>
                <small>
                  Ref {shortId(report.target_id)} ·{" "}
                  {new Date(report.created_at).toLocaleString()} ·{" "}
                  {report.status}
                </small>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={busy === report.id || report.status === "reviewed"}
                onClick={() => resolveReport(report)}
              >
                {report.status === "reviewed" ? "Reviewed" : "Mark reviewed"}
              </button>
            </article>
          ))
        )}
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h3>Events</h3>
            <p>Recently published campus events and hackathons.</p>
          </div>
        </div>
        {events.length ? (
          events.map((event) => (
            <article className="admin-row" key={event.id}>
              <div>
                <strong>{event.title}</strong>
                <p>
                  {event.type} · {event.start_date}
                </p>
              </div>
              <button
                type="button"
                className="admin-danger-btn"
                disabled={busy === event.id}
                onClick={() =>
                  setPendingRemoval({
                    kind: "event",
                    id: event.id,
                    title: event.title,
                  })
                }
              >
                Remove
              </button>
            </article>
          ))
        ) : (
          <p className="admin-muted">No events published.</p>
        )}
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h3>Project updates</h3>
            <p>Recent team progress posts and milestones.</p>
          </div>
        </div>
        {updates.length ? (
          updates.map((update) => (
            <article className="admin-row" key={update.id}>
              <div>
                <strong>{update.title}</strong>
                <p>
                  {update.update_type} ·{" "}
                  {new Date(update.created_at).toLocaleDateString()}
                </p>
              </div>
              <button
                type="button"
                className="admin-danger-btn"
                disabled={busy === update.id}
                onClick={() =>
                  setPendingRemoval({
                    kind: "update",
                    id: update.id,
                    title: update.title,
                  })
                }
              >
                Remove
              </button>
            </article>
          ))
        ) : (
          <p className="admin-muted">No project updates published.</p>
        )}
      </section>

      <ConfirmModal
        open={Boolean(pendingRemoval)}
        title={`Remove ${pendingRemoval?.kind === "event" ? "event" : "update"}?`}
        description={
          pendingRemoval
            ? `This permanently deletes "${pendingRemoval.title}". This action cannot be undone.`
            : ""
        }
        confirmLabel="Remove"
        destructive
        onCancel={() => setPendingRemoval(null)}
        onConfirm={confirmRemoveContent}
      />
    </div>
  );
}
