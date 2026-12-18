import { useMemo, useRef, useState, useEffect } from "react";
import { supabase } from "./supabase";
import { Avatar, BrandLogo } from "./components/BrandLogo";
import TeamBoardPreview from "./components/TeamBoardPreview";
import {
  ArrowRightIcon,
  BookIcon,
  CloseIcon,
  CloudIcon,
  CodeIcon,
  CpuIcon,
  MenuIcon,
  PaletteIcon,
  RocketIcon,
  SearchIcon,
} from "./components/Icons";
import "./App.css";
import "./Landing.css";

const CATEGORIES = [
  {
    id: "web",
    title: "Full-stack & web",
    description:
      "Frontend engineers, backend builders, and API specialists pairing up for web apps.",
    skills: ["React", "Node.js", "JavaScript", "SQL"],
    icon: CodeIcon,
    color: "var(--role-web)",
    soft: "var(--role-web-soft)",
    border: "var(--role-web-border)",
  },
  {
    id: "ai",
    title: "AI & data science",
    description:
      "ML builders, model evaluators, and analytics partners tackling data-heavy problems.",
    skills: ["Python", "Machine Learning", "AI", "Data Science"],
    icon: CpuIcon,
    color: "var(--role-ml)",
    soft: "var(--role-ml-soft)",
    border: "var(--role-ml-border)",
  },
  {
    id: "design",
    title: "UI/UX & product design",
    description:
      "Figma designers, design-system thinkers, and researchers owning product flows.",
    skills: ["UI/UX Design", "Figma", "Web Development"],
    icon: PaletteIcon,
    color: "var(--role-design)",
    soft: "var(--role-design-soft)",
    border: "var(--role-design-border)",
  },
  {
    id: "cloud",
    title: "Cloud & security",
    description:
      "Infrastructure learners, DevOps builders, and security testers hardening deployments.",
    skills: ["Cloud Computing", "Cybersecurity", "Java"],
    icon: CloudIcon,
    color: "var(--role-cloud)",
    soft: "var(--role-cloud-soft)",
    border: "var(--role-cloud-border)",
  },
  {
    id: "startups",
    title: "Hackathons & startups",
    description:
      "Fast-moving teams shipping weekend prototypes and early campus products.",
    skills: ["Leadership", "Communication", "App Development"],
    icon: RocketIcon,
    color: "var(--role-startup)",
    soft: "var(--role-startup-soft)",
    border: "var(--role-startup-border)",
  },
  {
    id: "research",
    title: "Academic & research",
    description:
      "Paper co-authors, lab collaborators, and domain specialists working across semesters.",
    skills: ["Research", "Python", "C++"],
    icon: BookIcon,
    color: "var(--role-research)",
    soft: "var(--role-research-soft)",
    border: "var(--role-research-border)",
  },
];

const SAMPLE_SPOTLIGHTS = [
  {
    name: "Nikhil Deshmukh",
    avatarId: "blue-hair",
    branch: "Computer science",
    year: "Year 3",
    campus: "Engineering track",
    roleColor: "var(--role-web)",
    roleSoft: "var(--role-web-soft)",
    roleBorder: "var(--role-web-border)",
    skills: ["React", "Node.js", "UI/UX Design"],
    availability: "Evenings",
    note: "Looking for an ML or backend partner to ship a campus utility app this semester.",
  },
  {
    name: "Meenakshi Nair",
    avatarId: "green-hoodie",
    branch: "Data science",
    year: "Year 4",
    campus: "Research track",
    roleColor: "var(--role-ml)",
    roleSoft: "var(--role-ml-soft)",
    roleBorder: "var(--role-ml-border)",
    skills: ["Python", "Machine Learning", "Data Science"],
    availability: "Weekends",
    note: "Building lightweight NLP tools and keen to collaborate with frontend and Figma peers.",
  },
  {
    name: "Siddharth Kulkarni",
    avatarId: "bun-earrings",
    branch: "Design & HCI",
    year: "Year 2",
    campus: "Product track",
    roleColor: "var(--role-design)",
    roleSoft: "var(--role-design-soft)",
    roleBorder: "var(--role-design-border)",
    skills: ["Figma", "UI/UX Design", "Communication"],
    availability: "Flexible",
    note: "Ready to own user flows, prototypes, and pitch decks for cross-campus hackathon teams.",
  },
];

const PROJECT_SHOWCASE = [
  {
    track: "Hackathon sprint",
    title: "Campus transit & safety companion",
    summary:
      "Multi-role squad pairing mobile engineering, real-time mapping, and product design.",
    roles: [
      { label: "Frontend", color: "var(--role-web)", soft: "var(--role-web-soft)", border: "var(--role-web-border)" },
      { label: "Backend & APIs", color: "var(--role-cloud)", soft: "var(--role-cloud-soft)", border: "var(--role-cloud-border)" },
      { label: "UI/UX design", color: "var(--role-design)", soft: "var(--role-design-soft)", border: "var(--role-design-border)" },
    ],
    duration: "Weekend build",
    format: "Cross-campus",
  },
  {
    track: "AI & research",
    title: "Indic speech study & evaluation kit",
    summary:
      "Research team combining Python model evaluation with clean web tooling.",
    roles: [
      { label: "ML engineer", color: "var(--role-ml)", soft: "var(--role-ml-soft)", border: "var(--role-ml-border)" },
      { label: "Data analyst", color: "var(--role-research)", soft: "var(--role-research-soft)", border: "var(--role-research-border)" },
      { label: "Frontend", color: "var(--role-web)", soft: "var(--role-web-soft)", border: "var(--role-web-border)" },
    ],
    duration: "4–6 weeks",
    format: "Remote",
  },
  {
    track: "Campus product",
    title: "Student lab & equipment scheduler",
    summary:
      "Campus utility uniting full-stack architecture, security review, and QA.",
    roles: [
      { label: "Full-stack lead", color: "var(--role-web)", soft: "var(--role-web-soft)", border: "var(--role-web-border)" },
      { label: "Cloud & security", color: "var(--role-cloud)", soft: "var(--role-cloud-soft)", border: "var(--role-cloud-border)" },
      { label: "Pitch & product", color: "var(--role-startup)", soft: "var(--role-startup-soft)", border: "var(--role-startup-border)" },
    ],
    duration: "Semester build",
    format: "Evenings",
  },
];

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Create your account",
    body: "Sign up with email and pick your institution from 400+ Indian colleges.",
  },
  {
    step: "2",
    title: "Add skills and availability",
    body: "List what you build with and when you can meet so matches stay practical.",
  },
  {
    step: "3",
    title: "Filter by role or skill",
    body: "Find students across campuses who fill the gaps on your project team.",
  },
  {
    step: "4",
    title: "Connect and start building",
    body: "Send a request, invite someone to an open slot, and message directly.",
  },
];

const WHY_JOIN = [
  {
    title: "Student-only directory",
    body: "College verification keeps profiles focused on active students instead of random spam.",
  },
  {
    title: "Role-first team matching",
    body: "Post the exact role your team is missing. Students with that skill can find you.",
  },
  {
    title: "400+ Indian institutions",
    body: "Select your college during onboarding from a searchable NIRF-indexed list.",
  },
  {
    title: "Direct chat once connected",
    body: "Move straight from reviewing a student's skills to planning the build in one place.",
  },
];

export default function Auth({ passwordRecovery = false, onPasswordRecoveryComplete }) {
  const [isLogin, setIsLogin] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(
    () =>
      passwordRecovery ||
      new URLSearchParams(window.location.search).get("password-recovery") === "1"
  );
  const [passwordUpdated, setPasswordUpdated] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    if (passwordRecovery) setIsPasswordRecovery(true);
  }, [passwordRecovery]);

  const [trackQuery, setTrackQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0].id);
  const [searchPromptHint, setSearchPromptHint] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const authCardRef = useRef(null);
  const emailInputRef = useRef(null);

  const filteredCategories = useMemo(() => {
    const q = trackQuery.trim().toLowerCase();
    if (!q) return CATEGORIES;
    return CATEGORIES.filter((category) => {
      const text = `${category.title} ${category.description} ${category.skills.join(" ")}`.toLowerCase();
      return text.includes(q);
    });
  }, [trackQuery]);

  const activeTrack =
    filteredCategories.find((item) => item.id === selectedCategory) ||
    filteredCategories[0] ||
    CATEGORIES[0];

  function focusAuth(mode, hint = "") {
    setIsLogin(mode === "login");
    setIsForgotPassword(false);
    setIsPasswordRecovery(false);
    setPasswordUpdated(false);
    setMessage("");
    setIsError(false);
    setMobileNavOpen(false);
    if (hint) setSearchPromptHint(hint);
    authCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => {
      emailInputRef.current?.focus();
    }, 260);
  }

  function scrollToSection(id) {
    setMobileNavOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setIsError(false);

    if (!isLogin && !name.trim()) {
      setMessage("Please enter your full name.");
      setIsError(true);
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name.trim() } },
        });
        if (error) throw error;
        setMessage("Account created. Check your email to confirm, then log in.");
        setIsError(false);
        setIsLogin(true);
      }
    } catch (error) {
      setMessage(error.message || "Something went wrong. Please try again.");
      setIsError(true);
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword(event) {
    event.preventDefault();
    setMessage("");
    setIsError(false);

    if (!email.trim()) {
      setMessage("Please enter your registered email address.");
      setIsError(true);
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/?password-recovery=1`,
      });
      if (error) throw error;
      setMessage(
        "If an account exists with this email, a recovery link will arrive shortly."
      );
      setIsError(false);
    } catch (error) {
      setMessage(error.message || "Unable to send recovery email.");
      setIsError(true);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdatePassword(event) {
    event.preventDefault();
    setMessage("");
    setIsError(false);

    if (newPassword.length < 6) {
      setMessage("Your password must contain at least 6 characters.");
      setIsError(true);
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("The passwords do not match.");
      setIsError(true);
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setMessage("Your password has been updated.");
      setIsError(false);
      setNewPassword("");
      setConfirmPassword("");
      setPasswordUpdated(true);
    } catch (error) {
      setMessage(error.message || "Unable to update your password.");
      setIsError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="landing-container landing-nav-inner">
          <a href="#top" aria-label="Eluntra home">
            <BrandLogo dark showTagline={false} />
          </a>

          <nav className="landing-nav-links" aria-label="Landing sections">
            <a href="#categories">Explore skills</a>
            <a href="#how-it-works">How it works</a>
            <a href="#spotlights">Profiles</a>
            <a href="#projects">Projects</a>
          </nav>

          <div className="landing-nav-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm landing-login-btn"
              onClick={() => focusAuth("login")}
            >
              Log in
            </button>
            <button
              type="button"
              className="landing-menu-btn"
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((open) => !open)}
            >
              {mobileNavOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="landing-mobile-drawer">
            <div className="landing-container landing-mobile-drawer-inner">
              <button type="button" onClick={() => scrollToSection("categories")}>
                Explore skills
              </button>
              <button type="button" onClick={() => scrollToSection("how-it-works")}>
                How it works
              </button>
              <button type="button" onClick={() => scrollToSection("spotlights")}>
                Profiles
              </button>
              <button type="button" onClick={() => scrollToSection("projects")}>
                Projects
              </button>
              <div className="landing-mobile-drawer-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => focusAuth("login")}
                >
                  Log in
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => focusAuth("signup")}
                >
                  Create account
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      <main id="top">
        <section className="landing-hero">
          <div className="landing-container landing-hero-grid">
            <div className="landing-hero-copy">
              <h1>Find the missing roles on your next campus build.</h1>

              <p className="hero-subtitle">
                Post the role your team is missing. Students with that skill
                across 400+ Indian institutions can find you and join the build.
              </p>

              <div className="hero-primary-ctas">
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => focusAuth("signup")}
                >
                  Get started
                  <ArrowRightIcon size={16} />
                </button>
              </div>

              <TeamBoardPreview />

              <p className="hero-fact">
                400+ NIRF-indexed Indian institutions ready during onboarding.
              </p>
            </div>

            <div className="auth-card-wrap">
              <div className="auth-card" ref={authCardRef}>
                {!isForgotPassword && !isPasswordRecovery && (
                  <div
                    className="auth-tabs"
                    role="tablist"
                    aria-label="Authentication mode"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={!isLogin}
                      className={`auth-tab ${!isLogin ? "is-active" : ""}`}
                      onClick={() => {
                        setIsLogin(false);
                        setMessage("");
                        setIsError(false);
                      }}
                    >
                      Create account
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isLogin}
                      className={`auth-tab ${isLogin ? "is-active" : ""}`}
                      onClick={() => {
                        setIsLogin(true);
                        setMessage("");
                        setIsError(false);
                      }}
                    >
                      Log in
                    </button>
                  </div>
                )}

                <div className="auth-card-head">
                  <h2>
                    {isPasswordRecovery
                      ? passwordUpdated
                        ? "Password updated"
                        : "Set a new password"
                      : isForgotPassword
                        ? "Reset your password"
                        : isLogin
                          ? "Welcome back"
                          : "Join Eluntra"}
                  </h2>
                  <p>
                    {isPasswordRecovery
                      ? passwordUpdated
                        ? "Your new password is ready."
                        : "Choose a new password for your account."
                      : isForgotPassword
                        ? "Enter your email and we will send a recovery link."
                        : searchPromptHint ||
                          (isLogin
                            ? "Sign in to reach your teams and messages."
                            : "Create your student profile to connect across campuses.")}
                  </p>
                </div>

                {isPasswordRecovery && passwordUpdated ? (
                  <div className="auth-form">
                    <button
                      type="button"
                      className="btn btn-primary btn-lg btn-block"
                      onClick={() => onPasswordRecoveryComplete?.()}
                    >
                      Continue to Eluntra
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={
                      isPasswordRecovery
                        ? handleUpdatePassword
                        : isForgotPassword
                          ? handleForgotPassword
                          : handleSubmit
                    }
                    className="auth-form"
                  >
                    {!isForgotPassword && !isPasswordRecovery && !isLogin && (
                      <label className="field">
                        <span className="field-label">Full name</span>
                        <input
                          className="input"
                          value={name}
                          onChange={(event) => setName(event.target.value)}
                          placeholder="e.g. Aarav Mehta"
                          autoComplete="name"
                          required
                        />
                      </label>
                    )}

                    {!isPasswordRecovery && (
                      <label className="field">
                        <span className="field-label">Email address</span>
                        <input
                          ref={emailInputRef}
                          className="input"
                          type="email"
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          placeholder="you@college.edu"
                          autoComplete="email"
                          required
                        />
                      </label>
                    )}

                    {isPasswordRecovery && (
                      <>
                        <label className="field">
                          <span className="field-label">New password</span>
                          <input
                            className="input"
                            type="password"
                            value={newPassword}
                            onChange={(event) => setNewPassword(event.target.value)}
                            placeholder="At least 6 characters"
                            autoComplete="new-password"
                            minLength={6}
                            required
                          />
                        </label>
                        <label className="field">
                          <span className="field-label">Confirm new password</span>
                          <input
                            className="input"
                            type="password"
                            value={confirmPassword}
                            onChange={(event) => setConfirmPassword(event.target.value)}
                            placeholder="Re-enter your password"
                            autoComplete="new-password"
                            minLength={6}
                            required
                          />
                        </label>
                      </>
                    )}

                    {!isForgotPassword && !isPasswordRecovery && (
                      <label className="field">
                        <span className="field-label">Password</span>
                        <input
                          className="input"
                          type="password"
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          placeholder="At least 6 characters"
                          autoComplete={isLogin ? "current-password" : "new-password"}
                          minLength={6}
                          required
                        />
                      </label>
                    )}

                    {isLogin && !isForgotPassword && !isPasswordRecovery && (
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => {
                          setIsForgotPassword(true);
                          setMessage("");
                          setIsError(false);
                        }}
                      >
                        Forgot password?
                      </button>
                    )}

                    <button
                      className="btn btn-primary btn-lg btn-block"
                      type="submit"
                      disabled={loading}
                    >
                      {loading
                        ? "Please wait..."
                        : isPasswordRecovery
                          ? "Update password"
                          : isForgotPassword
                            ? "Send recovery link"
                            : isLogin
                              ? "Log in"
                              : "Create account"}
                    </button>
                  </form>
                )}

                {message && (
                  <div
                    role="status"
                    className={`auth-status ${isError ? "is-error" : ""}`}
                  >
                    {message}
                  </div>
                )}

                {isForgotPassword && (
                  <p className="auth-footer-note">
                    Remembered your password?{" "}
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => {
                        setIsForgotPassword(false);
                        setIsPasswordRecovery(false);
                        setIsLogin(true);
                        setMessage("");
                        setIsError(false);
                      }}
                    >
                      Back to log in
                    </button>
                  </p>
                )}

                {!isForgotPassword && !isPasswordRecovery && (
                  <p className="auth-footer-note">
                    {isLogin ? "New to Eluntra?" : "Already have an account?"}{" "}
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => {
                        setIsLogin(!isLogin);
                        setMessage("");
                        setIsError(false);
                      }}
                    >
                      {isLogin ? "Create an account" : "Log in"}
                    </button>
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* TRACK BROWSER — COLOR-CODED INTERACTIVE CENTREPIECE */}
        <section id="categories" className="landing-section">
          <div className="landing-container">
            <div className="landing-section-head">
              <div>
                <h2>Explore collaboration tracks</h2>
                <p>
                  Each track carries its own role colour across teams, skills,
                  and open project seats.
                </p>
              </div>
              <div className="track-search">
                <SearchIcon size={16} />
                <label htmlFor="track-search-input" className="sr-only">
                  Search collaboration tracks by skill
                </label>
                <input
                  id="track-search-input"
                  type="search"
                  value={trackQuery}
                  onChange={(event) => setTrackQuery(event.target.value)}
                  placeholder="Search a skill, like React"
                />
              </div>
            </div>

            <div className="tracks-browser">
              <div className="tracks-list" role="tablist" aria-label="Collaboration tracks">
                {filteredCategories.map((category) => {
                  const Icon = category.icon;
                  const active = activeTrack.id === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls="selected-track-details"
                      className={`track-list-item ${active ? "is-selected" : ""}`}
                      style={{
                        "--track-color": category.color,
                        "--track-soft": category.soft,
                        "--track-border": category.border,
                      }}
                      onClick={() => setSelectedCategory(category.id)}
                    >
                      <span className="track-list-icon">
                        <Icon size={18} />
                      </span>
                      <span className="track-list-copy">
                        <strong>{category.title}</strong>
                        <small>{category.skills.slice(0, 3).join(", ")}</small>
                      </span>
                    </button>
                  );
                })}
                {filteredCategories.length === 0 && (
                  <p className="track-empty">No tracks match “{trackQuery}”.</p>
                )}
              </div>

              <aside
                className="track-detail-panel"
                id="selected-track-details"
                role="tabpanel"
                style={{
                  "--track-color": activeTrack.color,
                  "--track-soft": activeTrack.soft,
                  "--track-border": activeTrack.border,
                }}
              >
                <div className="track-detail-heading">
                  <span className="track-detail-icon">
                    <activeTrack.icon size={24} />
                  </span>
                  <h3>{activeTrack.title}</h3>
                </div>
                <p>{activeTrack.description}</p>
                <div className="track-detail-skills-block">
                  <h4>Common skills in this track</h4>
                  <div className="track-detail-skills">
                    {activeTrack.skills.map((skill) => (
                      <span className="role-tag" key={skill}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() =>
                    focusAuth(
                      "signup",
                      `Create an account to find students in ${activeTrack.title}.`
                    )
                  }
                >
                  Find collaborators
                </button>
              </aside>
            </div>
          </div>
        </section>

        {/* FOUR STEPS — ONE HORIZONTAL STRIP */}
        <section id="how-it-works" className="landing-section landing-section--alt">
          <div className="landing-container">
            <div className="landing-section-head">
              <div>
                <h2>How it works</h2>
                <p>Four steps from signing up to shipping with a full squad.</p>
              </div>
            </div>

            <ol className="workflow-strip">
              {HOW_IT_WORKS.map((item) => (
                <li key={item.step} className="workflow-strip-item">
                  <span className="workflow-strip-num">{item.step}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* SPOTLIGHT PROFILES — ILLUSTRATED AVATARS + SINGLE SECTION NOTE */}
        <section id="spotlights" className="landing-section">
          <div className="landing-container">
            <div className="landing-section-head">
              <div>
                <h2>How student profiles look</h2>
                <p>
                  Sample profiles showing how skills, branch, and availability
                  line up inside the directory.
                </p>
              </div>
            </div>

            <div className="spotlight-grid">
              {SAMPLE_SPOTLIGHTS.map((item) => (
                <article
                  key={item.name}
                  className="spotlight-card"
                  style={{
                    "--track-color": item.roleColor,
                    "--track-soft": item.roleSoft,
                    "--track-border": item.roleBorder,
                  }}
                >
                  <div className="spotlight-head">
                    <Avatar
                      name={item.name}
                      seed={item.name}
                      avatarId={item.avatarId}
                      size={48}
                      radius={48}
                    />
                    <div className="spotlight-meta">
                      <h3>{item.name}</h3>
                      <p>{item.branch}</p>
                      <span>{item.year}</span>
                    </div>
                  </div>
                  <p className="spotlight-note">{item.note}</p>
                  <div className="tag-row">
                    {item.skills.map((skill) => (
                      <span key={skill} className="role-tag">
                        {skill}
                      </span>
                    ))}
                  </div>
                  <dl className="spotlight-meta-grid">
                    <div>
                      <dt>Track</dt>
                      <dd>{item.campus}</dd>
                    </div>
                    <div>
                      <dt>Availability</dt>
                      <dd>{item.availability}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* PROJECT BLUEPRINTS — SINGLE SECTION NOTE */}
        <section id="projects" className="landing-section landing-section--alt">
          <div className="landing-container">
            <div className="landing-section-head">
              <div>
                <h2>Team structures you can post</h2>
                <p>
                  Sample project briefs showing how multi-role squads split
                  engineering, design, and pitch work.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  focusAuth(
                    "signup",
                    "Create an account to post open roles and build a team."
                  )
                }
              >
                Start building
              </button>
            </div>

            <div className="showcase-grid">
              {PROJECT_SHOWCASE.map((project) => (
                <article key={project.title} className="showcase-card">
                  <div className="showcase-top">
                    <span className="showcase-track-name">{project.track}</span>
                  </div>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  <dl className="showcase-meta-grid">
                    <div>
                      <dt>Duration</dt>
                      <dd>{project.duration}</dd>
                    </div>
                    <div>
                      <dt>Format</dt>
                      <dd>{project.format}</dd>
                    </div>
                  </dl>
                  <div className="showcase-roles">
                    <span className="showcase-roles-label">Open roles</span>
                    <div className="tag-row">
                      {project.roles.map((role) => (
                        <span
                          key={role.label}
                          className="role-tag"
                          style={{
                            "--track-color": role.color,
                            "--track-soft": role.soft,
                            "--track-border": role.border,
                          }}
                        >
                          {role.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* WHY JOIN — PLAIN TWO-COLUMN LIST */}
        <section id="why-eluntra" className="landing-section">
          <div className="landing-container">
            <div className="landing-section-head">
              <div>
                <h2>What you can do on Eluntra</h2>
              </div>
            </div>

            <ul className="why-plain-list">
              {WHY_JOIN.map((item) => (
                <li key={item.title} className="why-plain-item">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </li>
              ))}
            </ul>

            <div className="landing-cta-box">
              <div className="landing-cta-content">
                <h2>Post an open role for your next project</h2>
                <p>
                  Set up your profile, list your skills, and invite students who
                  complement your team.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => focusAuth("signup")}
              >
                Get started
                <ArrowRightIcon size={16} />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <div className="landing-footer-brand">
            <BrandLogo dark showTagline />
            <span>© {new Date().getFullYear()} Eluntra</span>
          </div>
          <div className="landing-footer-links">
            <a href="#categories">Explore skills</a>
            <a href="#how-it-works">How it works</a>
            <a href="#spotlights">Profiles</a>
            <a href="#projects">Projects</a>
          </div>
        </div>
      </footer>

      <div className="landing-mobile-bar">
        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={() => focusAuth("signup")}
        >
          Create account
        </button>
      </div>
    </div>
  );
}
