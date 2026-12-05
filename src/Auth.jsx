import { useEffect, useRef, useState } from "react";
import { supabase } from "./supabase";
import { Avatar, BrandLogo } from "./components/BrandLogo";
import HeroParticleCanvas from "./components/HeroParticleCanvas";
import {
  ArrowRightIcon,
  BookIcon,
  CloseIcon,
  CloudIcon,
  CodeIcon,
  CpuIcon,
  GraduationCapIcon,
  LayersIcon,
  MenuIcon,
  MessageIcon,
  PaletteIcon,
  RocketIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "./components/Icons";
import { MonochromeDividerArtwork } from "./components/MonochromeArt";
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
    description:
      "Frontend architects, backend engineers, and API builders ready to ship.",
    skills: ["React", "Node.js", "JavaScript", "SQL"],
    icon: CodeIcon,
  },
  {
    id: "ai",
    title: "AI & Data Science",
    description:
      "ML researchers, model trainers, and analytics collaborators.",
    skills: ["Python", "Machine Learning", "AI", "Data Science"],
    icon: CpuIcon,
  },
  {
    id: "design",
    title: "UI/UX & Product Design",
    description:
      "Figma designers, design-system thinkers, and user researchers.",
    skills: ["UI/UX Design", "Figma", "Web Development"],
    icon: PaletteIcon,
  },
  {
    id: "cloud",
    title: "Cloud & Cybersecurity",
    description:
      "Infrastructure builders, DevOps learners, and security enthusiasts.",
    skills: ["Cloud Computing", "Cybersecurity", "Java"],
    icon: CloudIcon,
  },
  {
    id: "startups",
    title: "Hackathons & Startups",
    description:
      "Fast-moving builders, team leads, and founders looking for co-builders.",
    skills: ["Leadership", "Communication", "App Development"],
    icon: RocketIcon,
  },
  {
    id: "research",
    title: "Academic & Research",
    description:
      "Paper co-authors, lab collaborators, and domain specialists.",
    skills: ["Research", "Python", "C++"],
    icon: BookIcon,
  },
];

const SAMPLE_SPOTLIGHTS = [
  {
    name: "Aarav Mehta",
    branch: "Computer Science · Year 3",
    college: "Illustrative Profile · Engineering",
    skills: ["React", "Node.js", "UI/UX Design"],
    interest: "Hackathons & Startups",
    availability: "Evenings",
    note: "Looking for an ML or backend partner to ship a campus utility app this semester.",
  },
  {
    name: "Diya Krishnan",
    branch: "Data Science · Year 4",
    college: "Illustrative Profile · Research",
    skills: ["Python", "Machine Learning", "Data Science"],
    interest: "AI & Open Source",
    availability: "Weekends",
    note: "Building lightweight NLP tools and keen to collaborate with frontend & Figma peers.",
  },
  {
    name: "Raghav Sharma",
    branch: "Design & HCI · Year 2",
    college: "Illustrative Profile · Product",
    skills: ["Figma", "UI/UX Design", "Communication"],
    interest: "Mobile Apps & Hackathons",
    availability: "Flexible",
    note: "Ready to own user flows, prototypes, and pitch decks for cross-college hackathon teams.",
  },
];

const PROJECT_SHOWCASE = [
  {
    track: "Hackathon Sprint",
    title: "Campus Transit & Safety Companion",
    summary:
      "Example multi-role squad pairing mobile engineering, real-time mapping, and product design.",
    roles: ["React / Mobile Lead", "Backend & APIs", "UI/UX Designer"],
    cadence: "Weekend build · Cross-campus",
  },
  {
    track: "AI & Research",
    title: "Indic Speech Study & Evaluation Kit",
    summary:
      "Example research collaboration combining Python model evaluation with clean web tooling.",
    roles: ["ML Engineer", "Data Analyst", "Frontend Engineer"],
    cadence: "Flexible · 4–6 weeks",
  },
  {
    track: "Campus Product",
    title: "Student Lab & Equipment Scheduler",
    summary:
      "Example campus utility build uniting full-stack architecture, security review, and QA.",
    roles: ["Full-Stack Lead", "Cloud & Security", "Product Lead"],
    cadence: "Evenings · Semester build",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create your account",
    body: "Sign up with your email and set up your academic profile across 400+ NIRF-indexed Indian institutions.",
  },
  {
    step: "02",
    title: "Student verification",
    body: "Discovery, connections, and messaging unlock once your student verification is reviewed and approved.",
  },
  {
    step: "03",
    title: "Discover by skill & branch",
    body: "Search across campuses by React, Python, Figma, academic status, availability, and collaboration interests.",
  },
  {
    step: "04",
    title: "Connect & message live",
    body: "Send connection requests, accept collaborators, and coordinate builds in real-time direct chat.",
  },
];

const WHY_JOIN = [
  {
    title: "Verified student-only network",
    body: "Verification gating ensures you connect with genuine college students, researchers, and alumni.",
    icon: ShieldCheckIcon,
  },
  {
    title: "Built for complementary teams",
    body: "Find the designer for your backend, the ML engineer for your product idea, or your next hackathon squad.",
    icon: SparklesIcon,
  },
  {
    title: "400+ Indian institutions indexed",
    body: "Select your college or university from our searchable NIRF-backed institution directory during onboarding.",
    icon: GraduationCapIcon,
  },
  {
    title: "Direct real-time messaging",
    body: "Move straight from discovering a student profile to chatting in real time once connected.",
    icon: MessageIcon,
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

  const [heroSearch, setHeroSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [searchPromptHint, setSearchPromptHint] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const pageRef = useRef(null);
  const heroRef = useRef(null);
  const authCardRef = useRef(null);
  const emailInputRef = useRef(null);
  const projectsSectionRef = useRef(null);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return undefined;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const revealNodes = Array.from(root.querySelectorAll("[data-reveal]"));
    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      revealNodes.forEach((node) => node.classList.add("is-revealed"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealNodes.forEach((node) => observer.observe(node));

    let scrollRaf = 0;
    const updateScrollVars = () => {
      scrollRaf = 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      root.style.setProperty("--scroll-progress", progress.toFixed(4));
    };

    const onScroll = () => {
      if (!scrollRaf) {
        scrollRaf = window.requestAnimationFrame(updateScrollVars);
      }
    };

    const onHeroPointerMove = (event) => {
      const hero = heroRef.current;
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      const px = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const py = ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      hero.style.setProperty("--mx", px.toFixed(3));
      hero.style.setProperty("--my", py.toFixed(3));
    };

    updateScrollVars();
    window.addEventListener("scroll", onScroll, { passive: true });
    const heroEl = heroRef.current;
    heroEl?.addEventListener("pointermove", onHeroPointerMove, {
      passive: true,
    });

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(scrollRaf);
      window.removeEventListener("scroll", onScroll);
      heroEl?.removeEventListener("pointermove", onHeroPointerMove);
    };
  }, []);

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
    setTimeout(() => {
      emailInputRef.current?.focus();
    }, 280);
  }

  function scrollToSection(id) {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleHeroSearch(event) {
    event.preventDefault();
    const term = heroSearch.trim();
    if (!term) {
      focusAuth(
        "signup",
        "Create your student account to browse verified teammates."
      );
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
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/?password-recovery=1`,
        }
      );

      if (error) throw error;

      setMessage(
        "If an account exists with this email, a password recovery link will be sent shortly."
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
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      setMessage("Your password has been updated successfully.");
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
    <div className="landing-page" ref={pageRef}>
      <header className="landing-header">
        <div className="landing-scroll-progress" aria-hidden="true" />
        <div className="landing-container landing-nav-inner">
          <a href="#top" aria-label="SkillSync Home">
            <BrandLogo dark showTagline={false} />
          </a>

          <nav className="landing-nav-links" aria-label="Landing sections">
            <a href="#categories">Explore Skills</a>
            <a href="#how-it-works">How it Works</a>
            <a href="#spotlights">Collaboration</a>
            <a href="#projects">Projects</a>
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
              Get Started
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
                Explore Skills
              </button>
              <button type="button" onClick={() => scrollToSection("how-it-works")}>
                How it Works
              </button>
              <button type="button" onClick={() => scrollToSection("spotlights")}>
                Collaboration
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
                  Get Started
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      <main id="top">
        {/* HERO + 3D WEBGL PARTICLE FIELD + AUTH CARD */}
        <section className="landing-hero" ref={heroRef}>
          <HeroParticleCanvas containerRef={heroRef} />

          <div className="landing-container landing-hero-grid">
            <div className="landing-hero-copy">
              <h1 className="hero-kinetic-title">
                <span className="hero-line-mask">
                  <span className="hero-line-inner hero-line-1">
                    Find the right teammates.
                  </span>
                </span>
                <span className="hero-line-mask">
                  <span className="hero-line-inner hero-line-2">
                    <em>Build projects worth shipping.</em>
                  </span>
                </span>
              </h1>

              <p className="hero-subtitle hero-stagger-2">
                Discover verified college students across India by skills,
                branch, and availability. Assemble hackathon squads, launch
                campus builds, and collaborate in real time.
              </p>

              <div className="hero-primary-ctas hero-stagger-3">
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => focusAuth("signup")}
                >
                  Get Started
                  <ArrowRightIcon size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  onClick={() =>
                    projectsSectionRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    })
                  }
                >
                  <LayersIcon size={16} />
                  Explore Projects
                </button>
              </div>

              <form
                className="hero-search-form hero-stagger-4"
                onSubmit={handleHeroSearch}
              >
                <span className="hero-search-icon">
                  <SearchIcon size={18} />
                </span>
                <label htmlFor="landing-search" className="sr-only">
                  Search skills, roles, or interests
                </label>
                <input
                  id="landing-search"
                  type="search"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder='Search "React", "UI/UX Design", "Machine Learning", or "Hackathons"...'
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  Find talent
                </button>
              </form>

              <div className="hero-popular-row hero-stagger-5">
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

              <div className="hero-floating-signals hero-stagger-5" aria-hidden="true">
                <div className="hero-float-pill hero-float-pill--a">
                  <span className="hero-float-dot" />
                  <span>Skill-Gap Sync</span>
                  <strong>React + ML + Design</strong>
                </div>
                <div className="hero-float-pill hero-float-pill--b">
                  <span className="hero-float-dot" />
                  <span>Campus Gate</span>
                  <strong>Verified Students Only</strong>
                </div>
              </div>

              <div className="hero-proof-strip hero-stagger-6">
                <div className="hero-proof-item">
                  <strong>400+</strong>
                  <span>NIRF-indexed Indian institutions</span>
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

            <div className="auth-card-wrap hero-stagger-4">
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
                          : "Join SkillSync"}
                  </h2>
                  <p>
                    {isPasswordRecovery
                      ? passwordUpdated
                        ? "Your new password is ready. Continue to your SkillSync workspace."
                        : "Choose a new password for your SkillSync account."
                      : isForgotPassword
                        ? "Enter your registered email address and we'll send you a recovery link."
                        : searchPromptHint
                          ? searchPromptHint
                          : isLogin
                            ? "Sign in to access your network, connections, and messages."
                            : "Create your student profile and start connecting across campuses."}
                  </p>
                </div>

                {isPasswordRecovery && passwordUpdated ? (
                  <div className="auth-form">
                    <button
                      type="button"
                      className="btn btn-primary btn-lg btn-block"
                      onClick={() => onPasswordRecoveryComplete?.()}
                    >
                      Continue to SkillSync
                      <ArrowRightIcon size={16} />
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
                          placeholder="e.g. Ananya Sharma"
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
                            placeholder="Enter your new password"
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
                            placeholder="Re-enter your new password"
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
                        style={{ marginTop: "-8px", marginBottom: "12px" }}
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
                              ? "Log in to workspace"
                              : "Create free student account"}
                      {!loading && <ArrowRightIcon size={16} />}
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
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SKILL CATEGORIES */}
        <section id="categories" className="landing-section">
          <div className="landing-container reveal-section" data-reveal>
            <div className="landing-section-head">
              <div>
                <span className="landing-eyebrow">Skill Directory</span>
                <h2>Explore collaboration tracks</h2>
                <p>
                  Select any discipline to sign in and filter verified students
                  by matching capabilities.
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

            <div className="categories-grid reveal-stagger">
              {CATEGORIES.map((category, idx) => {
                const Icon = category.icon;
                const active = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    style={{ "--reveal-i": idx }}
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
                      <Icon size={20} />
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

        {/* HOW IT WORKS */}
        <section
          id="how-it-works"
          className="landing-section landing-section--alt"
        >
          <div className="landing-container reveal-section" data-reveal>
            <div className="landing-section-head">
              <div>
                <span className="landing-eyebrow">Workflow</span>
                <h2>From sign-up to shipping in four steps</h2>
              </div>
            </div>

            <div className="steps-grid reveal-stagger">
              {HOW_IT_WORKS.map((item, idx) => (
                <article
                  key={item.step}
                  className="step-card"
                  style={{ "--reveal-i": idx }}
                >
                  <span className="step-num">{item.step}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* STUDENT COLLABORATION SHOWCASE */}
        <section id="spotlights" className="landing-section">
          <div className="landing-container reveal-section" data-reveal>
            <div className="landing-section-head">
              <div>
                <span className="landing-eyebrow">Collaboration Preview</span>
                <h2>How student profiles connect across campuses</h2>
                <p>
                  Illustrative collaborator profiles showing how verified
                  skills, academic details, and availability align.
                </p>
              </div>
            </div>

            <div className="spotlight-grid reveal-stagger">
              {SAMPLE_SPOTLIGHTS.map((item, idx) => (
                <article
                  key={item.name}
                  className="spotlight-card"
                  style={{ "--reveal-i": idx }}
                >
                  <div className="spotlight-head">
                    <Avatar
                      name={item.name}
                      seed={item.name}
                      size={44}
                      radius={10}
                    />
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

        {/* PROJECT SHOWCASE */}
        <section
          id="projects"
          ref={projectsSectionRef}
          className="landing-section landing-section--alt"
        >
          <div className="landing-container reveal-section" data-reveal>
            <div className="landing-section-head">
              <div>
                <span className="landing-eyebrow">Project Blueprints</span>
                <h2>Built for multi-role campus teams</h2>
                <p>
                  Assemble teammates around clear engineering, design, and
                  research roles — from weekend hackathons to full builds.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  focusAuth(
                    "signup",
                    "Create an account to connect with teammates and build projects."
                  )
                }
              >
                Start building
                <ArrowRightIcon size={15} />
              </button>
            </div>

            <div className="showcase-grid reveal-stagger">
              {PROJECT_SHOWCASE.map((project, idx) => (
                <article
                  key={project.title}
                  className="showcase-card"
                  style={{ "--reveal-i": idx }}
                >
                  <div className="showcase-top">
                    <span className="tag tag-match">{project.track}</span>
                    <span className="showcase-cadence">{project.cadence}</span>
                  </div>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  <div className="showcase-roles">
                    <span className="student-block-label">Typical roles</span>
                    <div className="tag-row">
                      {project.roles.map((role) => (
                        <span key={role} className="tag">
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* WHY JOIN + BOTTOM CTA */}
        <section id="why-skillsync" className="landing-section">
          <div className="landing-container reveal-section" data-reveal>
            <div className="landing-section-head">
              <div>
                <span className="landing-eyebrow">Why Students Join</span>
                <h2>Designed for serious campus collaboration</h2>
              </div>
            </div>

            <div className="why-grid reveal-stagger">
              {WHY_JOIN.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className="why-card"
                    style={{ "--reveal-i": idx }}
                  >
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

            <div className="landing-cta-box" style={{ marginTop: 48 }}>
              <MonochromeDividerArtwork />
              <div className="landing-cta-content">
                <h2>Ready to meet your next project partner?</h2>
                <p>
                  Create your SkillSync profile in under two minutes and join a
                  verified student community built for builders.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                style={{ position: "relative", zIndex: 1 }}
                onClick={() => focusAuth("signup")}
              >
                Get Started
                <ArrowRightIcon size={17} />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <div className="landing-footer-brand">
            <BrandLogo dark showTagline={false} />
            <span>
              © {new Date().getFullYear()} SkillSync. Built for college builders.
            </span>
          </div>
          <div className="landing-footer-links">
            <a href="#categories">Skills</a>
            <a href="#how-it-works">Workflow</a>
            <a href="#spotlights">Collaboration</a>
            <a href="#projects">Projects</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
