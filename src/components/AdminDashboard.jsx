import { useCallback, useEffect, useState } from "react";
import { supabase } from "../supabase";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ students: 0, events: 0, projects: 0, updates: 0, reports: 0 });
  const [reports, setReports] = useState([]);
  const [events, setEvents] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setError("");
    const tables = ["profiles", "campus_events", "projects", "project_updates", "content_reports"];
    const counts = await Promise.all(tables.map((table) => supabase.from(table).select("id", { count: "exact", head: true })));
    const failed = counts.find((item) => item.error);
    if (failed) setError(failed.error.message);
    setStats({ students: counts[0].count || 0, events: counts[1].count || 0, projects: counts[2].count || 0, updates: counts[3].count || 0, reports: counts[4].count || 0 });
    const [r, e, u] = await Promise.all([
      supabase.from("content_reports").select("*").order("created_at", { ascending: false }).limit(100),
      supabase.from("campus_events").select("id,title,type,start_date,created_by").order("created_at", { ascending: false }).limit(30),
      supabase.from("project_updates").select("id,title,project_id,author_id,created_at,update_type").order("created_at", { ascending: false }).limit(30),
    ]);
    if (r.error || e.error || u.error) setError((r.error || e.error || u.error).message);
    setReports(r.data || []); setEvents(e.data || []); setUpdates(u.data || []);
  }, []);
  useEffect(() => { load(); }, [load]);
  async function resolveReport(report) {
    setBusy(report.id);
    const { error: e } = await supabase.from("content_reports").update({ status: "reviewed", reviewed_at: new Date().toISOString() }).eq("id", report.id);
    if (e) setError(e.message); else await load();
    setBusy("");
  }
  async function removeContent(kind, id) {
    if (!window.confirm("Remove this content? This action cannot be undone.")) return;
    setBusy(id);
    const table = kind === "event" ? "campus_events" : "project_updates";
    const { error: e } = await supabase.from(table).delete().eq("id", id);
    if (e) setError(e.message); else await load();
    setBusy("");
  }
  return <main className="admin-dashboard animate-in">
    <header><span className="admin-kicker">ELUNTRA CONTROL CENTER</span><h2>Platform overview</h2><p>Monitor activity, review reports and moderate community content.</p></header>
    {error && <p className="admin-error">{error}</p>}
    <section className="admin-stat-grid">{Object.entries(stats).map(([key, value]) => <article key={key}><span>{key.replace("updates", "project updates")}</span><strong>{value.toLocaleString()}</strong></article>)}</section>
    <section className="admin-panel"><div className="admin-panel-heading"><div><h3>Content reports</h3><p>Review reports submitted by students.</p></div><button onClick={load}>Refresh</button></div>
      {!reports.length ? <p className="admin-muted">No reports found. New reports will appear here.</p> : reports.map((report) => <article className="admin-row" key={report.id}><div><strong>{report.target_type} · {report.reason}</strong><p>Content ID: {report.target_id}</p><p>{report.details || "No additional details"}</p><small>{new Date(report.created_at).toLocaleString()} · {report.status}</small></div><button disabled={busy === report.id || report.status === "reviewed"} onClick={() => resolveReport(report)}>{report.status === "reviewed" ? "Reviewed" : "Mark reviewed"}</button></article>)}
    </section>
    <section className="admin-panel"><div className="admin-panel-heading"><div><h3>Event moderation</h3><p>Recently published events and hackathons.</p></div></div>{events.map((event) => <article className="admin-row" key={event.id}><div><strong>{event.title}</strong><p>{event.type} · {event.start_date}</p></div><button className="admin-danger" disabled={busy === event.id} onClick={() => removeContent("event", event.id)}>Remove</button></article>)}{!events.length && <p className="admin-muted">No events published.</p>}</section>
    <section className="admin-panel"><div className="admin-panel-heading"><div><h3>Project update moderation</h3><p>Review recent team progress, milestones and achievements.</p></div></div>{updates.map((update) => <article className="admin-row" key={update.id}><div><strong>{update.title}</strong><p>{update.update_type} · {new Date(update.created_at).toLocaleDateString()}</p></div><button className="admin-danger" disabled={busy === update.id} onClick={() => removeContent("update", update.id)}>Remove</button></article>)}{!updates.length && <p className="admin-muted">No project updates published.</p>}</section>
  </main>;
}
