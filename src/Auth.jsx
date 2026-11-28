import { useRef, useState } from "react";
import { supabase } from "./supabase";
import { Avatar, BrandLogo } from "./components/BrandLogo";
import {
  ArrowRightIcon,
  BookIcon,
  CloudIcon,
  CodeIcon,
  CpuIcon,
  GraduationCapIcon,
  MessageIcon,
  PaletteIcon,
  RocketIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "./components/Icons";
import "./App.css";

const POPULAR_TAGS = [
  "React",
  "Python",
  "UI/UX Design",
  "Machine Learning",
  "Hackathons",
  "Node.js",
];

const CATEGORIES = [
  {
    id: "web",
    title: "Full-Stack & Web",
    description: "Frontend architects, backend engineers, and API builders ready to ship.",
    skills: ["React", "Node.js", "JavaScript", "SQL"],
    icon: CodeIcon,
  },
  {
    id: "ai",
    title: "AI & Data Science",
    description: "ML researchers, model trainers, and analytics collaborators.",
    skills: ["Python", "Machine Learning", "AI", "Data Science"],
    icon: CpuIcon,
  },
  {
    id: "design",
    title: "UI/UX & Product Design",
    description: "Figma designers, design-system thinkers, and user researchers.",
    skills: ["UI/UX Design", "Figma", "Web Development"],
    icon: PaletteIcon,
  },
  {
    id: "cloud",
    title: "Cloud & Cybersecurity",
    description: "Infrastructure builders, DevOps learners, and security enthusiasts.",
    skills: ["Cloud Computing", "Cybersecurity", "Java"],
    icon: CloudIcon,
  },
  {
    id: "startups",
    title: "Hackathons & Startups",
    description: "Fast-moving builders, team leads, and founders looking for co-builders.",
    skills: ["Leadership", "Communication", "App Development"],
    icon: RocketIcon,
  },
  {
    id: "research",
    title: "Academic & Research",
    description: "Paper co-authors, lab collaborators, and domain specialists.",
    skills: ["Research", "Python", "C++"],
    icon: BookIcon,
  },
];

const SAMPLE_SPOTLIGHTS = [
  {
    name: "Aarav Mehta",
    branch: "Computer Science · Year 3",
    college: "Sample Spotlight · Engineering",
    skills: ["React", "Node.js", "UI/UX Design"],
    interest: "Hackathons & Startups",
    availability: "Evenings",
    note: "Looking for an ML or backend partner to ship a campus utility app this semester.",
  },
  {
    name: "Diya Krishnan",
    branch: "Data Science · Year 4",
    college: "Sample Spotlight · Research",
    skills: ["Python", "Machine Learning", "Data Science"],
    interest: "AI & Open Source",
    availability: "Weekends",
    note: "Building lightweight NLP tools and keen to collaborate with frontend & Figma peers.",
  },
  {
    name: "Raghav Sharma",
    branch: "Design & HCI · Year 2",
    college: "Sample Spotlight · Product",
    skills: ["Figma", "UI/UX Design", "Communication"],
    interest: "Mobile Apps & Hackathons",
    availability: "Flexible",
    note: "Ready to own user flows, prototypes, and pitch decks for cross-college hackathon teams.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create your account",
    body: "Sign up with your email and set up your academic profile across 2,400+ Indian institutions.",
  },
  {
    step: "02",
    title: "Student verification",
    body: "Profiles, discovery, and messaging are unlocked once your student verification is approved.",
  },
  {
    step: "03",
    title: "Discover by skill & branch",
    body: "Search across colleges by React, Python, Figma, academic year, and collaboration interests.",
  },
  {
    step: "04",
    title: "Connect & message live",
    body: "Send connection requests, accept collaborators, and plan your next build in real-time chat.",
  },
];

const WHY_JOIN = [
  {
    title: "Verified student-only community",
    body: "Verification gating ensures you connect with genuine college students, researchers, and alumni.",
    icon: ShieldCheckIcon,
  },
  {
    title: "Built for complementary teams",
    body: "Find the designer for your backend, the ML engineer for your product idea, or your next hackathon squad.",
    icon: SparklesIcon,
  },
  {
    title: "2,400+ Indian institutions indexed",
    body: "Pick your college or university from our searchable NIRF-backed directory during onboarding.",
    icon: GraduationCapIcon,
  },
  {
    title: "Direct real-time messaging",
    body: "Go straight from discovering a student profile to chatting in real time once connected.",
    icon: MessageIcon,
  },
];

export default function Auth() {
  const [isLogin, setIsLogin] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const [heroSearch, setHeroSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [searchPromptHint, setSearchPromptHint] = useState("");

  const authCardRef = useRef(null);
  const emailInputRef = useRef(null);

  function focusAuth(mode, hint = "") {
    setIsLogin(mode === "login");
    setMessage("");
    setIsError(false);
    if (hint) setSearchPromptHint(hint);
    authCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => {
      emailInputRef.current?.focus();
    }, 280);
  }

  function handleHeroSearch(event) {
    event.preventDefault();
    const term = heroSearch.trim();
    if (!term) {
      focusAuth("signup", "Create your student account to browse verified teammates.");
      return;
    }
    focusAuth(
      "signup",
      `Join SkillSync or log in to discover verified students skilled in "${term}".`
    );
  }

  function handleTagExplore(tag) {
    setHeroSearch(tag);
    focusAuth(
      "signup",
      `Sign up or log in to connect with verified students in ${tag}.`
    );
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
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name.trim() },
          },
        });

        if (error) throw error;

        setMessage(
          "Account created! Check your email to confirm your account, then log in."
        );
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

  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="landing-container landing-nav-inner">
          <a href="#top" aria-label="SkillSync Home">
            <BrandLogo />
          </a>

          <nav className="landing-nav-links" aria-label="Landing sections">
            <a href="#categories">Explore Skills</a>
            <a href="#spotlights">Campus Spotlights</a>
            <a href="#how-it-works">How it Works</a>
            <a href="#why-skillsync">Why SkillSync</a>
          </nav>

          <div className="landing-nav-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => focusAuth("login")}
            >
              Log in
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => focusAuth("signup")}
            >
              Join SkillSync
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* HERO + AUTH CARD */}
        <section className="landing-hero">
          <div className="landing-container landing-hero-grid">
            <div>
              <div className="hero-kicker">
                <span className="hero-kicker-dot" />
                Verified Student Collaboration Platform
              </div>

              <h1>
                Find the right teammates.
                <br />
                <em>Build projects worth shipping.</em>
              </h1>

              <p className="hero-subtitle">
                Discover verified college students by skills, branch, and
                interests. Form hackathon squads, launch startup ideas, and
                collaborate across campuses in real time.
              </p>

              <form className="hero-search-form" onSubmit={handleHeroSearch}>
                <span className="hero-search-icon">
                  <SearchIcon size={19} />
                </span>
                <label htmlFor="landing-search" className="sr-only">
                  Search skills, roles, or interests
                </label>
                <input
                  id="landing-search"
                  type="search"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder='Try "React", "UI/UX Design", "Machine Learning", or "Hackathons"...'
                />
                <button type="submit" className="btn btn-primary">
                  Find talent
                  <ArrowRightIcon size={15} />
                </button>
              </form>

              <div className="hero-popular-row">
                <span>Popular:</span>
                {POPULAR_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className="hero-popular-chip"
                    onClick={() => handleTagExplore(tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <div className="hero-proof-strip">
                <div className="hero-proof-item">
                  <strong>2,400+</strong>
                  <span>Indian institutions supported</span>
                </div>
                <div className="hero-proof-item">
                  <strong>Verified</strong>
                  <span>Student-gated discovery &amp; chat</span>
                </div>
                <div className="hero-proof-item">
                  <strong>Real-time</strong>
                  <span>Direct messaging with connections</span>
                </div>
              </div>
            </div>

            <div className="auth-card" ref={authCardRef}>
              <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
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

              <div className="auth-card-head">
                <h2>{isLogin ? "Welcome back" : "Join SkillSync"}</h2>
                <p>
                  {searchPromptHint
                    ? searchPromptHint
                    : isLogin
                      ? "Sign in to access your network, connections, and messages."
                      : "Create your student profile and start connecting across campuses."}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="auth-form">
                {!isLogin && (
                  <label className="field">
                    <span className="field-label">Full name</span>
                    <input
                      className="input"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="e.g. Ananya Sharma"
                      autoComplete="name"
                      required
                    />
                  </label>
                )}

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

                <button
                  className="btn btn-primary btn-lg btn-block"
                  type="submit"
                  disabled={loading}
                >
                  {loading
                    ? "Please wait..."
                    : isLogin
                      ? "Log in to workspace"
                      : "Create free student account"}
                  {!loading && <ArrowRightIcon size={16} />}
                </button>
              </form>

              {message && (
                <div
                  role="status"
                  className={`auth-status ${isError ? "is-error" : ""}`}
                >
                  {message}
                </div>
              )}

              <p className="auth-footer-note">
                {isLogin ? "New to SkillSync?" : "Already have an account?"}{" "}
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
            </div>
          </div>
        </section>

        {/* POPULAR SKILL CATEGORIES */}
        <section id="categories" className="landing-section">
          <div className="landing-container">
            <div className="landing-section-head">
              <div>
                <span className="landing-eyebrow">Skill Marketplace</span>
                <h2>Explore popular collaboration categories</h2>
                <p>
                  Click any track to join and filter verified students with matching
                  capabilities.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => focusAuth("signup")}
              >
                Explore all students
                <ArrowRightIcon size={15} />
              </button>
            </div>

            <div className="categories-grid">
              {CATEGORIES.map((category) => {
                const Icon = category.icon;
                const active = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    className={`category-card ${active ? "is-highlighted" : ""}`}
                    onClick={() => {
                      setSelectedCategory(category.id);
                      setHeroSearch(category.skills[0]);
                      focusAuth(
                        "signup",
                        `Create an account or sign in to browse students in ${category.title}.`
                      );
                    }}
                  >
                    <div className="category-icon-box">
                      <Icon size={22} />
                    </div>
                    <h3>{category.title}</h3>
                    <p>{category.description}</p>
                    <div className="tag-row">
                      {category.skills.map((skill) => (
                        <span key={skill} className="tag tag-skill">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* SAMPLE CAMPUS SPOTLIGHTS */}
        <section id="spotlights" className="landing-section landing-section--alt">
          <div className="landing-container">
            <div className="landing-section-head">
              <div>
                <span className="landing-eyebrow">Discovery Preview</span>
                <h2>What student profiles look like inside SkillSync</h2>
                <p>
                  Illustrative collaborator profiles showing how skills, academic
                  details, and availability come together.
                </p>
              </div>
            </div>

            <div className="spotlight-grid">
              {SAMPLE_SPOTLIGHTS.map((item) => (
                <article key={item.name} className="spotlight-card">
                  <div className="spotlight-head">
                    <Avatar name={item.name} seed={item.name} size={46} />
                    <div className="spotlight-meta">
                      <h3>{item.name}</h3>
                      <p>{item.branch}</p>
                    </div>
                  </div>
                  <p className="spotlight-note">{item.note}</p>
                  <div className="tag-row">
                    {item.skills.map((skill) => (
                      <span key={skill} className="tag tag-skill">
                        {skill}
                      </span>
                    ))}
                    <span className="tag tag-interest">{item.interest}</span>
                  </div>
                  <div className="spotlight-foot">
                    <span>{item.college}</span>
                    <strong>{item.availability}</strong>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="landing-section">
          <div className="landing-container">
            <div className="landing-section-head">
              <div>
                <span className="landing-eyebrow">How SkillSync Works</span>
                <h2>From sign-up to shipping in four steps</h2>
              </div>
            </div>

            <div className="steps-grid">
              {HOW_IT_WORKS.map((item) => (
                <article key={item.step} className="step-card">
                  <span className="step-num">{item.step}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* WHY JOIN + BOTTOM CTA */}
        <section id="why-skillsync" className="landing-section landing-section--alt">
          <div className="landing-container">
            <div className="landing-section-head">
              <div>
                <span className="landing-eyebrow">Why Students Join</span>
                <h2>Designed for serious campus collaboration</h2>
              </div>
            </div>

            <div className="why-grid">
              {WHY_JOIN.map((item) => {
                const Icon = item.icon;
                return (
                  <article key={item.title} className="why-card">
                    <div className="why-icon">
                      <Icon size={20} />
                    </div>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.body}</p>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="landing-cta-box" style={{ marginTop: 44 }}>
              <div>
                <h2>Ready to meet your next project partner?</h2>
                <p>
                  Create your SkillSync profile in under two minutes and join a
                  verified student community built for builders.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-lime btn-lg"
                onClick={() => focusAuth("signup")}
              >
                Get started free
                <ArrowRightIcon size={17} />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <span>© {new Date().getFullYear()} SkillSync. Built for college builders.</span>
          <span>Verified Student Network · React + Supabase</span>
        </div>
      </footer>
    </div>
  );
}
