import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../supabase";
import "./EventsHub.css";

const EVENT_TYPES = ["All", "Hackathon", "Event", "Workshop", "Competition"];

const EMPTY_FORM = {
  type: "Hackathon",
  title: "",
  organizer: "",
  description: "",
  start_date: "",
  end_date: "",
  registration_deadline: "",
  location: "",
  mode: "Online",
  registration_url: "",
};

function formatDate(value) {
  if (!value) return "Date to be announced";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function isValidUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return ["http:", "https:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}

export default function EventsHub({ userId, canPublish = false }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeType, setActiveType] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError("");
    const { data, error: queryError } = await supabase
      .from("campus_events")
      .select("*")
      .order("start_date", { ascending: true })
      .order("created_at", { ascending: false });

    if (queryError) {
      setError(queryError.message);
      setEvents([]);
    } else {
      setEvents(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return events.filter((event) => {
      const matchesType = activeType === "All" || event.type === activeType;
      const haystack = [
        event.title,
        event.organizer,
        event.description,
        event.location,
        event.mode,
      ].filter(Boolean).join(" ").toLowerCase();
      return matchesType && (!query || haystack.includes(query));
    });
  }, [events, activeType, search]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submitEvent(event) {
    event.preventDefault();
    if (!userId || !canPublish || saving) return;

    const title = form.title.trim();
    const description = form.description.trim();
    if (title.length < 3 || description.length < 10) {
      setNotice("Add a title (at least 3 characters) and description (at least 10 characters).");
      return;
    }
    if (!form.start_date) {
      setNotice("Please choose a start date.");
      return;
    }
    if (form.end_date && form.end_date < form.start_date) {
      setNotice("The end date cannot be before the start date.");
      return;
    }
    if (form.registration_url && !isValidUrl(form.registration_url)) {
      setNotice("Enter a valid registration URL beginning with https:// or http://.");
      return;
    }

    setSaving(true);
    setNotice("");
    const payload = {
      created_by: userId,
      type: form.type,
      title,
      organizer: form.organizer.trim() || null,
      description,
      start_date: form.start_date,
      end_date: form.end_date || null,
      registration_deadline: form.registration_deadline || null,
      location: form.location.trim() || null,
      mode: form.mode,
      registration_url: form.registration_url.trim() || null,
    };

    const { data, error: insertError } = await supabase
      .from("campus_events")
      .insert(payload)
      .select()
      .single();

    if (insertError) {
      setNotice(insertError.message);
    } else {
      setEvents((current) => [...current, data].sort((a, b) =>
        String(a.start_date).localeCompare(String(b.start_date))
      ));
      setForm(EMPTY_FORM);
      setShowForm(false);
      setNotice("Your opportunity has been published.");
    }
    setSaving(false);
  }

  return (
    <div className="events-hub animate-in">
      <section className="events-hero">
        <div className="events-hero-copy">
          <span className="events-eyebrow">CAMPUS & COMMUNITY</span>
          <h2>Find your next <span>big opportunity.</span></h2>
          <p>Discover hackathons, workshops, competitions and student events — or share one with the ELUNTRA community.</p>
        </div>
        {canPublish && (
          <button className="events-primary-btn" type="button" onClick={() => { setShowForm((value) => !value); setNotice(""); }}>
            {showForm ? "Close form" : "+ Add hackathon / event"}
          </button>
        )}
      </section>

      {showForm && canPublish && (
        <form className="events-form-card" onSubmit={submitEvent}>
          <div className="events-section-heading">
            <div>
              <span className="events-eyebrow">COMMUNITY SUBMISSION</span>
              <h3>Share an opportunity</h3>
            </div>
          </div>
          <div className="events-form-grid">
            <label>Type
              <select value={form.type} onChange={(e) => updateField("type", e.target.value)}>
                {EVENT_TYPES.filter((type) => type !== "All").map((type) => <option key={type}>{type}</option>)}
              </select>
            </label>
            <label>Title *
              <input required minLength={3} maxLength={120} value={form.title} onChange={(e) => updateField("title", e.target.value)} placeholder="e.g. National Innovation Hackathon" />
            </label>
            <label>Organiser
              <input maxLength={160} value={form.organizer} onChange={(e) => updateField("organizer", e.target.value)} placeholder="College, company or community" />
            </label>
            <label>Mode
              <select value={form.mode} onChange={(e) => updateField("mode", e.target.value)}>
                <option>Online</option><option>Offline</option><option>Hybrid</option>
              </select>
            </label>
            <label>Start date *
              <input required type="date" value={form.start_date} onChange={(e) => updateField("start_date", e.target.value)} />
            </label>
            <label>End date
              <input type="date" min={form.start_date || undefined} value={form.end_date} onChange={(e) => updateField("end_date", e.target.value)} />
            </label>
            <label>Registration deadline
              <input type="date" value={form.registration_deadline} onChange={(e) => updateField("registration_deadline", e.target.value)} />
            </label>
            <label>Location
              <input maxLength={200} value={form.location} onChange={(e) => updateField("location", e.target.value)} placeholder="City / venue, or leave blank for online" />
            </label>
            <label className="events-form-wide">Registration link
              <input type="url" value={form.registration_url} onChange={(e) => updateField("registration_url", e.target.value)} placeholder="https://..." />
            </label>
            <label className="events-form-wide">Description *
              <textarea required minLength={10} maxLength={3000} rows={5} value={form.description} onChange={(e) => updateField("description", e.target.value)} placeholder="What is this opportunity about? Who can participate? What should students know?" />
            </label>
          </div>
          {notice && <p className="events-notice" role="status">{notice}</p>}
          <div className="events-form-actions">
            <button type="button" className="events-secondary-btn" onClick={() => { setShowForm(false); setNotice(""); }}>Cancel</button>
            <button type="submit" className="events-primary-btn" disabled={saving}>{saving ? "Publishing…" : "Publish opportunity"}</button>
          </div>
        </form>
      )}

      <section className="events-list-section">
        <div className="events-list-top">
          <div>
            <span className="events-eyebrow">DISCOVER</span>
            <h3>Explore opportunities</h3>
            <p>{filteredEvents.length} {filteredEvents.length === 1 ? "opportunity" : "opportunities"} shared with the community</p>
          </div>
          <input className="events-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search opportunities…" aria-label="Search opportunities" />
        </div>

        <div className="events-filter-row" aria-label="Filter by type">
          {EVENT_TYPES.map((type) => (
            <button key={type} type="button" className={`events-filter ${activeType === type ? "active" : ""}`} onClick={() => setActiveType(type)}>{type}</button>
          ))}
        </div>

        {loading ? (
          <div className="events-empty">Loading opportunities…</div>
        ) : error ? (
          <div className="events-error" role="alert">
            <strong>Couldn't load events.</strong>
            <span>{error}</span>
            <button type="button" className="events-secondary-btn" onClick={loadEvents}>Try again</button>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="events-empty">
            <span className="events-empty-mark">✳</span>
            <h4>No opportunities yet</h4>
            <p>When students share hackathons, workshops, competitions and campus events, they'll appear here.</p>
          </div>
        ) : (
          <div className="events-grid">
            {filteredEvents.map((item) => (
              <article className="events-card" key={item.id}>
                <div className="events-card-top">
                  <span className="events-type-tag">{item.type}</span>
                  <span className="events-mode">{item.mode}</span>
                </div>
                <h4>{item.title}</h4>
                {item.organizer && <p className="events-organizer">{item.organizer}</p>}
                <p className="events-description">{item.description}</p>
                <div className="events-meta">
                  <span><b>Date</b>{formatDate(item.start_date)}{item.end_date ? ` – ${formatDate(item.end_date)}` : ""}</span>
                  {item.registration_deadline && <span><b>Register by</b>{formatDate(item.registration_deadline)}</span>}
                  {item.location && <span><b>Location</b>{item.location}</span>}
                </div>
                {item.registration_url && (
                  <a className="events-register-link" href={item.registration_url} target="_blank" rel="noreferrer">Registration details ↗</a>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
