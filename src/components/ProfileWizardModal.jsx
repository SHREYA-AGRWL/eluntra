import { useMemo, useState } from "react";
import { CheckIcon, CloseIcon } from "./Icons";

export default function ProfileWizardModal({
  open,
  profile,
  setProfile,
  profileExists,
  profileStep,
  setProfileStep,
  saving,
  skillOptions,
  interestOptions,
  institutions,
  onToggleArrayValue,
  onSave,
  onClose,
  onToast,
}) {
  const [collegeDropdownOpen, setCollegeDropdownOpen] = useState(false);

  const matchingInstitutions = useMemo(() => {
    const query = (profile.college || "").trim().toLowerCase();
    if (!query) return institutions.slice(0, 10);
    return institutions
      .filter((inst) =>
        `${inst.name} ${inst.city || ""} ${inst.state || ""}`
          .toLowerCase()
          .includes(query)
      )
      .slice(0, 12);
  }, [profile.college, institutions]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-wizard-title"
    >
      <div className="modal-card">
        <div className="modal-head">
          <div>
            <span className="landing-eyebrow" style={{ marginBottom: 4 }}>
              Step {profileStep} of 3
            </span>
            <h2 id="profile-wizard-title" style={{ fontSize: "1.55rem" }}>
              {profileExists ? "Edit your student profile" : "Complete your student profile"}
            </h2>
            <p style={{ color: "var(--muted)", fontSize: "0.875rem", marginTop: 4 }}>
              {profileStep === 1 && "Tell classmates your name, college, branch, and availability."}
              {profileStep === 2 && "Highlight the technical and creative skills you bring to a team."}
              {profileStep === 3 && "Pick your collaboration interests and review your profile."}
            </p>
          </div>

          {profileExists && (
            <button
              type="button"
              className="modal-close-btn"
              onClick={onClose}
              aria-label="Close profile editor"
            >
              <CloseIcon size={18} />
            </button>
          )}
        </div>

        <div className="wizard-progress" aria-hidden="true">
          {[1, 2, 3].map((step) => (
            <div
              key={step}
              className={`wizard-step-bar ${
                step < profileStep
                  ? "is-done"
                  : step === profileStep
                    ? "is-current"
                    : ""
              }`}
            />
          ))}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
          }}
        >
          {profileStep === 1 && (
            <div style={{ display: "grid", gap: 15 }}>
              <label className="field">
                <span className="field-label">Full name</span>
                <input
                  className="input"
                  value={profile.name}
                  onChange={(event) =>
                    setProfile({ ...profile, name: event.target.value })
                  }
                  placeholder="Your full name"
                  required
                />
              </label>

              <div className="field institution-picker">
                <span className="field-label">College or university</span>
                <input
                  className="input"
                  value={profile.college}
                  onFocus={() => setCollegeDropdownOpen(true)}
                  onBlur={() => {
                    setTimeout(() => setCollegeDropdownOpen(false), 160);
                  }}
                  onChange={(event) => {
                    setProfile({ ...profile, college: event.target.value });
                    setCollegeDropdownOpen(true);
                  }}
                  placeholder="Search or type your college or university name..."
                  required
                />
                {collegeDropdownOpen && matchingInstitutions.length > 0 && (
                  <div className="institution-dropdown" role="listbox">
                    {matchingInstitutions.map((inst) => (
                      <button
                        key={`${inst.name}-${inst.city}`}
                        type="button"
                        className="institution-option"
                        onMouseDown={(event) => {
                          event.preventDefault();
                          setProfile({ ...profile, college: inst.name });
                          setCollegeDropdownOpen(false);
                        }}
                      >
                        <strong>{inst.name}</strong>
                        <span>
                          {[inst.city, inst.state].filter(Boolean).join(", ")}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                  gap: 12,
                }}
              >
                <label className="field">
                  <span className="field-label">Branch or department</span>
                  <input
                    className="input"
                    value={profile.branch}
                    onChange={(event) =>
                      setProfile({ ...profile, branch: event.target.value })
                    }
                    placeholder="e.g. Computer Science"
                  />
                </label>

                <label className="field">
                  <span className="field-label">Academic status</span>
                  <select
                    className="select"
                    value={profile.year}
                    onChange={(event) =>
                      setProfile({ ...profile, year: event.target.value })
                    }
                    required
                  >
                    <option value="">Select academic status</option>
                    <option value="1">First year</option>
                    <option value="2">Second year</option>
                    <option value="3">Third year</option>
                    <option value="4">Fourth year</option>
                    <option value="Postgraduate">Postgraduate</option>
                    <option value="Researcher">Researcher</option>
                    <option value="Professor">Professor</option>
                    <option value="Alumni">Alumni</option>
                  </select>
                </label>
              </div>

              <label className="field">
                <span className="field-label">Collaboration availability</span>
                <select
                  className="select"
                  value={profile.availability}
                  onChange={(event) =>
                    setProfile({ ...profile, availability: event.target.value })
                  }
                >
                  <option value="Flexible">Flexible</option>
                  <option value="Weekdays">Weekdays</option>
                  <option value="Weekends">Weekends</option>
                  <option value="Evenings">Evenings</option>
                </select>
              </label>
            </div>
          )}

          {profileStep === 2 && (
            <div style={{ display: "grid", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 style={{ fontSize: "1.05rem" }}>Select your skills</h3>
                <span style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                  {profile.skills.length} selected
                </span>
              </div>

              <div className="choice-chips-grid">
                {skillOptions.map((skill) => {
                  const selected = profile.skills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      className={`choice-pill ${selected ? "is-selected" : ""}`}
                      aria-pressed={selected}
                      onClick={() => onToggleArrayValue("skills", skill)}
                    >
                      {selected && <CheckIcon size={14} />}
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {profileStep === 3 && (
            <div style={{ display: "grid", gap: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 style={{ fontSize: "1.05rem" }}>Choose your interests</h3>
                <span style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                  {profile.interests.length} selected
                </span>
              </div>

              <div className="choice-chips-grid">
                {interestOptions.map((interest) => {
                  const selected = profile.interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      className={`choice-pill ${selected ? "is-selected" : ""}`}
                      aria-pressed={selected}
                      onClick={() => onToggleArrayValue("interests", interest)}
                    >
                      {selected && <CheckIcon size={14} />}
                      {interest}
                    </button>
                  );
                })}
              </div>

              <div className="wizard-summary">
                <strong style={{ fontSize: "0.9rem" }}>Profile summary</strong>
                <div>
                  <span style={{ color: "var(--muted)" }}>Name:</span>{" "}
                  <strong>{profile.name || "Not provided"}</strong>
                </div>
                <div>
                  <span style={{ color: "var(--muted)" }}>Institution:</span>{" "}
                  <strong>{profile.college || "Not provided"}</strong>
                </div>
                <div>
                  <span style={{ color: "var(--muted)" }}>Branch &amp; availability:</span>{" "}
                  <strong>
                    {profile.branch || "Not specified"} · {profile.availability || "Flexible"}
                  </strong>
                </div>
                <div>
                  <span style={{ color: "var(--muted)" }}>Selections:</span>{" "}
                  <strong>
                    {profile.skills.length} skills · {profile.interests.length} interests
                  </strong>
                </div>
              </div>
            </div>
          )}

          <div className="wizard-footer">
            <button
              key="profile-back"
              type="button"
              className="btn btn-secondary"
              disabled={profileStep === 1 || saving}
              onClick={() => setProfileStep((step) => Math.max(1, step - 1))}
            >
              Back
            </button>

            {profileStep < 3 ? (
              <button
                key="profile-continue"
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (profileStep === 1 && !profile.name.trim()) {
                    onToast("Please enter your name.");
                    return;
                  }
                  setProfileStep((step) => Math.min(3, step + 1));
                }}
              >
                Continue
              </button>
            ) : (
              <button
                key="profile-save"
                type="button"
                className="btn btn-primary"
                disabled={saving}
                onClick={() => onSave()}
              >
                {saving ? "Saving..." : "Save profile"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
