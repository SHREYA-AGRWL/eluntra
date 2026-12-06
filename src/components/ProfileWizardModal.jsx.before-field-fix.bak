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
  onRequestInstitution,
}) {
  const [collegeDropdownOpen, setCollegeDropdownOpen] = useState(false);
  const [customSkill, setCustomSkill] = useState("");
  const [customInterest, setCustomInterest] = useState("");

  const selectedInstitution = institutions.some(
    (inst) => inst.name === profile.college
  );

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

  async function handleInstitutionRequest() {
    const institutionName = (profile.college || "").trim();

    if (!institutionName) {
      onToast("Please enter an institution name.");
      return;
    }

    if (typeof onRequestInstitution !== "function") {
      console.error("onRequestInstitution callback is missing.");
      onToast("Institution request is not connected. Please try again.");
      return;
    }

    try {
      await onRequestInstitution(institutionName);
    } catch (error) {
      console.error("Institution request failed:", error);
      onToast("Unable to submit your institution request.");
    }
  }

  function handleContinue() {
    if (profileStep === 1) {
      if (
        !profile.name?.trim() ||
        !profile.course?.trim() ||
        !profile.bio?.trim()
      ) {
        onToast("Please complete your name, course, and bio.");
        return;
      }

      if (!selectedInstitution) {
        onToast(
          "Please select an institution from the directory. If it is missing, request its addition first."
        );
        return;
      }

      if (!profile.branch?.trim() || !profile.year) {
        onToast("Please complete your department and academic year.");
        return;
      }
    }

    if (profileStep === 2 && profile.skills.length < 3) {
      onToast("Please select at least 3 skills.");
      return;
    }

    if (profileStep === 3 && profile.interests.length < 3) {
      onToast("Please select at least 3 interests.");
      return;
    }

    setProfileStep((step) => Math.min(4, step + 1));
  }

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
            <span
              className="landing-eyebrow"
              style={{ marginBottom: 4 }}
            >
              Step {profileStep} of 4
            </span>

            <h2
              id="profile-wizard-title"
              style={{ fontSize: "1.55rem" }}
            >
              {profileExists
                ? "Edit your student profile"
                : "Complete your student profile"}
            </h2>

            <p
              style={{
                color: "var(--muted)",
                fontSize: "0.875rem",
                marginTop: 4,
              }}
            >
              {profileStep === 1 &&
                "Tell classmates your name, college, branch, and availability."}
              {profileStep === 2 &&
                "Highlight the technical and creative skills you bring to a team."}
              {profileStep === 3 &&
                "Pick your collaboration interests and review your profile."}
              {profileStep === 4 &&
                "Add professional links, experience, certifications and achievements to build your portfolio."}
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
          {[1, 2, 3, 4].map((step) => (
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
                  value={profile.name || ""}
                  onChange={(event) =>
                    setProfile({ ...profile, name: event.target.value })
                  }
                  placeholder="Your full name"
                  required
                />
              </label>

              <div className="field institution-picker">
                <span className="field-label">
                  College or university
                </span>

                <input
                  className="input"
                  value={profile.college || ""}
                  onFocus={() => setCollegeDropdownOpen(true)}
                  onBlur={() => {
                    setTimeout(
                      () => setCollegeDropdownOpen(false),
                      160
                    );
                  }}
                  onChange={(event) => {
                    setProfile({
                      ...profile,
                      college: event.target.value,
                    });
                    setCollegeDropdownOpen(true);
                  }}
                  placeholder="Type to search 2,400+ Indian institutions..."
                  required
                />

                {collegeDropdownOpen &&
                  matchingInstitutions.length > 0 && (
                    <div
                      className="institution-dropdown"
                      role="listbox"
                    >
                      {matchingInstitutions.map((inst) => (
                        <button
                          key={`${inst.name}-${inst.city}`}
                          type="button"
                          className="institution-option"
                          onMouseDown={(event) => {
                            event.preventDefault();
                            setProfile({
                              ...profile,
                              college: inst.name,
                            });
                            setCollegeDropdownOpen(false);
                          }}
                        >
                          <strong>{inst.name}</strong>
                          <span>
                            {[inst.city, inst.state]
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
              </div>

              {!selectedInstitution &&
                profile.college?.trim() && (
                  <div className="institution-request-note">
                    <p>
                      Can't find your institution? You can request
                      its addition below.
                    </p>

                    <button
                      type="button"
                      className="link"
                      onClick={handleInstitutionRequest}
                    >
                      Request this institution
                    </button>
                  </div>
                )}

              <label className="field">
                <span className="field-label">Degree / course</span>
                <input
                  className="input"
                  value={profile.course || ""}
                  onChange={(event) =>
                    setProfile({
                      ...profile,
                      course: event.target.value,
                    })
                  }
                  placeholder="e.g. B.Tech, B.Sc. Biotechnology"
                  required
                />
              </label>

              <label className="field">
                <span className="field-label">Short bio</span>
                <textarea
                  className="input"
                  rows={3}
                  maxLength={300}
                  value={profile.bio || ""}
                  onChange={(event) =>
                    setProfile({
                      ...profile,
                      bio: event.target.value,
                    })
                  }
                  placeholder="A little about what you enjoy building or learning..."
                  required
                />
              </label>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(190px, 1fr))",
                  gap: 12,
                }}
              >
                <label className="field">
                  <span className="field-label">
                    Branch or department
                  </span>
                  <input
                    className="input"
                    value={profile.branch || ""}
                    onChange={(event) =>
                      setProfile({
                        ...profile,
                        branch: event.target.value,
                      })
                    }
                    placeholder="e.g. Computer Science"
                  />
                </label>

                <label className="field">
                  <span className="field-label">
                    Academic status
                  </span>
                  <select
                    className="select"
                    value={profile.year || ""}
                    onChange={(event) =>
                      setProfile({
                        ...profile,
                        year: event.target.value,
                      })
                    }
                    required
                  >
                    <option value="1">First Year</option>
                    <option value="2">Second Year</option>
                    <option value="3">Third Year</option>
                    <option value="4">Fourth Year</option>
                    <option value="5">Fifth Year</option>
                    <option value="Diploma">Diploma</option>
                    <option value="Master's">Master's</option>
                    <option value="PhD Scholar">PhD Scholar</option>
                    <option value="Researcher">Researcher</option>
                    <option value="Professor">Professor</option>
                    <option value="Alumni">Alumni</option>
                  </select>
                </label>
              </div>

              <label className="field">
                <span className="field-label">
                  Collaboration availability
                </span>
                <select
                  className="select"
                  value={profile.availability || "Flexible"}
                  onChange={(event) =>
                    setProfile({
                      ...profile,
                      availability: event.target.value,
                    })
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
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <h3 style={{ fontSize: "1.05rem" }}>
                  Select your skills
                </h3>
                <span
                  style={{
                    fontSize: "0.82rem",
                    color: "var(--muted)",
                  }}
                >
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
                      className={`choice-pill ${
                        selected ? "is-selected" : ""
                      }`}
                      aria-pressed={selected}
                      onClick={() =>
                        onToggleArrayValue("skills", skill)
                      }
                    >
                      {selected && <CheckIcon size={14} />}
                      {skill}
                    </button>
                  );
                })}
              </div>

              <div className="custom-tag-entry">
                <input
                  className="input"
                  value={customSkill}
                  onChange={(event) =>
                    setCustomSkill(event.target.value)
                  }
                  placeholder="Add a custom skill"
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      const value = customSkill.trim();

                      if (
                        value &&
                        !profile.skills.some(
                          (item) =>
                            item.toLowerCase() === value.toLowerCase()
                        )
                      ) {
                        onToggleArrayValue("skills", value);
                      }

                      setCustomSkill("");
                    }
                  }}
                />

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    const value = customSkill.trim();

                    if (
                      value &&
                      !profile.skills.some(
                        (item) =>
                          item.toLowerCase() === value.toLowerCase()
                      )
                    ) {
                      onToggleArrayValue("skills", value);
                    }

                    setCustomSkill("");
                  }}
                >
                  Add skill
                </button>
              </div>

              <p className="field-hint">
                Choose at least 3 skills. Custom skills are supported.
              </p>
            </div>
          )}

          {profileStep === 3 && (
            <div style={{ display: "grid", gap: 16 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <h3 style={{ fontSize: "1.05rem" }}>
                  Choose your interests
                </h3>
                <span
                  style={{
                    fontSize: "0.82rem",
                    color: "var(--muted)",
                  }}
                >
                  {profile.interests.length} selected
                </span>
              </div>

              <div className="choice-chips-grid">
                {interestOptions.map((interest) => {
                  const selected =
                    profile.interests.includes(interest);

                  return (
                    <button
                      key={interest}
                      type="button"
                      className={`choice-pill ${
                        selected ? "is-selected" : ""
                      }`}
                      aria-pressed={selected}
                      onClick={() =>
                        onToggleArrayValue("interests", interest)
                      }
                    >
                      {selected && <CheckIcon size={14} />}
                      {interest}
                    </button>
                  );
                })}
              </div>

              <div className="custom-tag-entry">
                <input
                  className="input"
                  value={customInterest}
                  onChange={(event) =>
                    setCustomInterest(event.target.value)
                  }
                  placeholder="Add a custom interest"
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      const value = customInterest.trim();

                      if (
                        value &&
                        !profile.interests.some(
                          (item) =>
                            item.toLowerCase() === value.toLowerCase()
                        )
                      ) {
                        onToggleArrayValue("interests", value);
                      }

                      setCustomInterest("");
                    }
                  }}
                />

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    const value = customInterest.trim();

                    if (
                      value &&
                      !profile.interests.some(
                        (item) =>
                          item.toLowerCase() === value.toLowerCase()
                      )
                    ) {
                      onToggleArrayValue("interests", value);
                    }

                    setCustomInterest("");
                  }}
                >
                  Add interest
                </button>
              </div>

              <p className="field-hint">
                Choose at least 3 interests. Custom interests are supported.
              </p>

              <div className="wizard-summary">
                <strong style={{ fontSize: "0.9rem" }}>
                  Profile summary
                </strong>

                <div>
                  <span style={{ color: "var(--muted)" }}>Name:</span>{" "}
                  <strong>{profile.name || "Not provided"}</strong>
                </div>

                <div>
                  <span style={{ color: "var(--muted)" }}>
                    Institution:
                  </span>{" "}
                  <strong>
                    {profile.college || "Not provided"}
                  </strong>
                </div>

                <div>
                  <span style={{ color: "var(--muted)" }}>
                    Course:
                  </span>{" "}
                  <strong>
                    {profile.course || "Not provided"}
                  </strong>
                </div>

                <div>
                  <span style={{ color: "var(--muted)" }}>
                    Branch &amp; availability:
                  </span>{" "}
                  <strong>
                    {profile.branch || "Not specified"} ·{" "}
                    {profile.availability || "Flexible"}
                  </strong>
                </div>

                <div>
                  <span style={{ color: "var(--muted)" }}>
                    Selections:
                  </span>{" "}
                  <strong>
                    {profile.skills.length} skills ·{" "}
                    {profile.interests.length} interests
                  </strong>
                </div>
              </div>
            </div>
          )}

          {profileStep === 4 && (
            <div style={{ display: "grid", gap: 16 }}>
              <div className="wizard-summary">
                <strong>Professional links</strong>
                <label className="field">
                  <span className="field-label">Professional headline</span>
                  <input className="input" maxLength={120} value={profile.headline || ""} onChange={(event) => setProfile({ ...profile, headline: event.target.value })} placeholder="e.g. Bioinformatics student | Python & ML enthusiast" />
                </label>
                <label className="field">
                  <span className="field-label">LinkedIn profile URL</span>
                  <input className="input" type="url" value={profile.linkedin_url || ""} onChange={(event) => setProfile({ ...profile, linkedin_url: event.target.value })} placeholder="https://www.linkedin.com/in/your-profile" />
                </label>
                <label className="field">
                  <span className="field-label">GitHub profile URL</span>
                  <input className="input" type="url" value={profile.github_url || ""} onChange={(event) => setProfile({ ...profile, github_url: event.target.value })} placeholder="https://github.com/username" />
                </label>
                <label className="field">
                  <span className="field-label">Portfolio / personal website</span>
                  <input className="input" type="url" value={profile.portfolio_url || ""} onChange={(event) => setProfile({ ...profile, portfolio_url: event.target.value })} placeholder="https://yourportfolio.com" />
                </label>
              </div>
              <label className="field">
                <span className="field-label">Experience (one entry per line)</span>
                <textarea className="input" rows={3} value={(profile.experience || []).join("\n")} onChange={(event) => setProfile({ ...profile, experience: event.target.value.split("\n").map((item) => item.trim()).filter(Boolean) })} placeholder="Research Intern — Lab / Organisation (2026)\nFrontend Developer — Student project team (2025)" />
              </label>
              <label className="field">
                <span className="field-label">Certifications (one per line)</span>
                <textarea className="input" rows={3} value={(profile.certifications || []).join("\n")} onChange={(event) => setProfile({ ...profile, certifications: event.target.value.split("\n").map((item) => item.trim()).filter(Boolean) })} placeholder="Python for Everybody — University of Michigan\nAWS Cloud Practitioner" />
              </label>
              <label className="field">
                <span className="field-label">Achievements (one per line)</span>
                <textarea className="input" rows={3} value={(profile.achievements || []).join("\n")} onChange={(event) => setProfile({ ...profile, achievements: event.target.value.split("\n").map((item) => item.trim()).filter(Boolean) })} placeholder="Finalist — National Hackathon 2026\nWinner — College project showcase" />
              </label>
              <p className="field-hint">All professional details are optional. Only add links and achievements you want other students to see.</p>
            </div>
          )}

          <div className="wizard-footer">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={profileStep === 1 || saving}
              onClick={() =>
                setProfileStep((step) => Math.max(1, step - 1))
              }
            >
              Back
            </button>

            {profileStep < 4 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleContinue}
              >
                Continue
              </button>
            ) : (
              <button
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