import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { CloseIcon } from "./Icons";
import { LEVELS, readSavedLevels, saveLevels, readFunctionError, highestLevel } from "./architectUtils";

const GOALS = ["Hackathon", "Portfolio / resume", "Learn something new", "Startup / real users", "Research / academic", "Just for fun"];
const TIMELINES = ["1–2 weeks", "3–4 weeks", "4–6 weeks", "2–3 months", "3–6 months"];
const TEAM_SIZES = ["1", "2", "3", "4", "5", "6+"];
const MAX_SKILLS = 15;

export default function ProjectIdeas({ userId, onUseIdea }) {
  const [skills, setSkills] = useState([]);
  const [profileLoading, setProfileLoading] = useState(true);
  const [newSkill, setNewSkill] = useState("");
  const [goal, setGoal] = useState(GOALS[1]);
  const [timeline, setTimeline] = useState(TIMELINES[2]);
  const [teamSize, setTeamSize] = useState("1");
  const [interests, setInterests] = useState("");
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function loadProfileSkills() {
      setProfileLoading(true);
      const { data } = await supabase.from("profiles").select("skills").eq("id", userId).maybeSingle();
      if (cancelled) return;
      const saved = readSavedLevels(userId);
      const names = (Array.isArray(data?.skills) ? data.skills : []).filter(Boolean).map((skill) => String(skill));
      setSkills([...new Set(names)].slice(0, MAX_SKILLS).map((name) => ({ name, level: LEVELS.includes(saved[name]) ? saved[name] : "Beginner" })));
      setProfileLoading(false);
    }
    loadProfileSkills();
    return () => { cancelled = true; };
  }, [userId]);

  function updateSkills(next) {
    setSkills(next);
    saveLevels(userId, next);
  }
  const setLevel = (name, level) => updateSkills(skills.map((skill) => (skill.name === name ? { ...skill, level } : skill)));
  const removeSkill = (name) => updateSkills(skills.filter((skill) => skill.name !== name));

  function addSkill(event) {
    event.preventDefault();
    const name = newSkill.trim().slice(0, 40);
    if (!name) return;
    if (skills.length >= MAX_SKILLS) { setError(`You can add up to ${MAX_SKILLS} skills.`); return; }
    if (skills.some((skill) => skill.name.toLowerCase() === name.toLowerCase())) { setNewSkill(""); return; }
    setError("");
    updateSkills([...skills, { name, level: "Beginner" }]);
    setNewSkill("");
  }

  async function generate() {
    if (skills.length === 0) { setError("Add at least one skill and set your level for it."); return; }
    setError("");
    setLoading(true);
    setIdeas([]);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke("project-ideas", { body: { skills, goal, timeline, teamSize, interests } });
      if (invokeError) throw new Error(await readFunctionError(invokeError));
      if (!data?.ideas?.length) throw new Error(data?.error || "No ideas came back. Please try again.");
      setIdeas(data.ideas);
    } catch (err) {
      setError(err.message || "Something went wrong. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function applyIdea(idea) {
    onUseIdea?.({
      text: `${idea.title}: ${idea.pitch}`,
      experience: highestLevel(skills),
      timeline,
      teamSize,
      skillsText: [...(idea.skills_used || []), ...(idea.stretch_skills || [])].join(", "),
    });
  }

  return (
    <div className="mc-ideas">
      <section className="mc-block" aria-labelledby="mc-ideas-skills">
        <span className="mc-label">STEP 1</span>
        <h3 id="mc-ideas-skills">Rate your skills honestly</h3>
        <p className="mc-muted">Better ideas come from honest levels. Beginner is fine. Ideas will be matched to what you pick.</p>
        {profileLoading ? (
          <p className="mc-muted" role="status">Loading your skills…</p>
        ) : skills.length === 0 ? (
          <p className="mc-muted">No skills on your profile yet. Add a few below.</p>
        ) : (
          <ul className="mc-skill-list">
            {skills.map((skill) => (
              <li className="mc-skill-row" key={skill.name}>
                <span className="mc-skill-name">{skill.name}</span>
                <div className="mc-levels" role="radiogroup" aria-label={`Your level in ${skill.name}`}>
                  {LEVELS.map((level) => (
                    <button key={level} type="button" role="radio" aria-checked={skill.level === level} className={skill.level === level ? "is-active" : ""} onClick={() => setLevel(skill.name, level)}>{level}</button>
                  ))}
                </div>
                <button type="button" className="mc-x" onClick={() => removeSkill(skill.name)} aria-label={`Remove ${skill.name}`}><CloseIcon size={14} /></button>
              </li>
            ))}
          </ul>
        )}
        <form className="mc-add" onSubmit={addSkill}>
          <input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} placeholder="Add another skill, such as Flutter" aria-label="Add a skill" maxLength={40} />
          <button type="submit" className="mc-btn mc-btn-ghost">Add skill</button>
        </form>
      </section>

      <section className="mc-block" aria-labelledby="mc-ideas-goal">
        <span className="mc-label">STEP 2</span>
        <h3 id="mc-ideas-goal">What are you aiming for?</h3>
        <div className="mc-fields">
          <label className="mc-field">Goal<select value={goal} onChange={(e) => setGoal(e.target.value)}>{GOALS.map((x) => <option key={x}>{x}</option>)}</select></label>
          <label className="mc-field">Time available<select value={timeline} onChange={(e) => setTimeline(e.target.value)}>{TIMELINES.map((x) => <option key={x}>{x}</option>)}</select></label>
          <label className="mc-field">Team size<select value={teamSize} onChange={(e) => setTeamSize(e.target.value)}>{TEAM_SIZES.map((x) => <option key={x}>{x}</option>)}</select></label>
        </div>
        <label className="mc-field">Topics you enjoy (optional)
          <input value={interests} onChange={(e) => setInterests(e.target.value)} maxLength={300} placeholder="Health, music, sustainability, games…" />
        </label>
        {error && <div className="mc-error" role="alert">{error}</div>}
        <button className="mc-btn mc-btn-wide" type="button" onClick={generate} disabled={loading || profileLoading}>
          {loading ? "Finding ideas that fit you…" : ideas.length ? "Get 4 new ideas" : "Get project ideas"}
        </button>
      </section>

      {loading && <div className="mc-typing" role="status"><span /><span /><span /><em>Matching ideas to your skills. This takes about 20 to 40 seconds.</em></div>}

      {ideas.length > 0 && (
        <section className="mc-idea-grid" aria-live="polite" aria-label="Project ideas">
          {ideas.map((idea, index) => (
            <article className="mc-idea" key={`${idea.title}-${index}`}>
              <div className="mc-idea-top">
                <span className="mc-idea-no">{String(index + 1).padStart(2, "0")}</span>
                <div className="mc-badges"><span>{idea.difficulty}</span><span>{idea.estimated_time}</span></div>
              </div>
              <h4>{idea.title}</h4>
              <p>{idea.pitch}</p>
              <p className="mc-muted"><strong>Why it fits you.</strong> {idea.why_it_fits}</p>
              <div className="mc-chips">
                {(idea.skills_used || []).map((s) => <span key={`u-${s}`}>{s}</span>)}
                {(idea.stretch_skills || []).map((s) => <span className="is-stretch" key={`s-${s}`}>+ learn {s}</span>)}
              </div>
              <div className="mc-two">
                <div><h5>Key features</h5><ul>{(idea.key_features || []).map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                <div><h5>First week</h5><ol>{(idea.first_steps || []).map((x, i) => <li key={i}>{x}</li>)}</ol></div>
              </div>
              <button type="button" className="mc-btn mc-btn-wide" onClick={() => applyIdea(idea)}>Plan this project</button>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
