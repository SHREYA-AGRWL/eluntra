
import { useState } from "react";
import { supabase } from "./supabase";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (!isLogin && !name.trim()) {
      setMessage("Please enter your name.");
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
        setIsLogin(true);
        setLoading(false);
        return;
      }
    } catch (error) {
      setMessage(error.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="welcome-screen">
      <nav className="welcome-nav">
        <div className="brand welcome-brand">
          <span className="brand-mark">
            s<span>✳</span>
          </span>
          <span className="brand-word">
            skill<span>sync</span>
            <small>YOUR PEOPLE. YOUR POTENTIAL.</small>
          </span>
        </div>
      </nav>

      <main className="welcome-main">
        <div className="welcome-copy-large">
          <div className="welcome-kicker">
            <span /> YOUR NEXT CHAPTER STARTS HERE
          </div>

          <h1>
            {isLogin ? "Welcome back." : "Find your people."}
            <br />
            <em>{isLogin ? "Let's build together." : "Start with SkillSync."}</em>
          </h1>

          <p>
            Meet students who complement your skills, find projects worth
            building, and discover opportunities beyond your classroom.
          </p>

          <form onSubmit={handleSubmit} className="profile-fields">
            {!isLogin && (
              <label>
                Your name
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your full name"
                  autoComplete="name"
                  required
                />
              </label>
            )}

            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </label>

            <label>
              Password
              <input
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
              className="button button-lime get-started-button"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isLogin
                  ? "Log in ↗"
                  : "Create account ↗"}
            </button>
          </form>

          {message && <p role="status">{message}</p>}

          <p>
            {isLogin ? "New to SkillSync?" : "Already have an account?"}{" "}
            <button
              type="button"
              className="text-button"
              onClick={() => {
                setIsLogin(!isLogin);
                setMessage("");
              }}
            >
              {isLogin ? "Create an account" : "Log in"}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
