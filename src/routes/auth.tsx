import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in | PACHIVO" }, { name: "robots", content: "noindex" }] }),
  component: AuthPage,
});

type Mode = "signin" | "signup" | "forgot";
const titles: Record<Mode, string> = { signin: "Admin sign in", signup: "Create account", forgot: "Reset password" };

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  function switchTo(next: Mode) {
    setMode(next);
    setError("");
    setNotice("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (mode === "signin") {
        const { error: problem } = await supabase.auth.signInWithPassword({ email, password });
        if (problem) throw problem;
        await navigate({ to: "/admin", replace: true });
      } else if (mode === "signup") {
        const { data, error: problem } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth` } });
        if (problem) throw problem;
        if (data.session) await navigate({ to: "/admin", replace: true });
        else setNotice("Check your email and open the confirmation link, then sign in here.");
      } else {
        const { error: problem } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (problem) throw problem;
        setNotice("If that email has an account, a reset link is on its way.");
      }
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "That did not work. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page" id="main">
      <div className="auth-card">
        <img src="/images/pachivo-logo-hq.webp" alt="PACHIVO" width={1859} height={390} />
        <h1>{titles[mode]}</h1>
        <p>{mode === "signin" ? "Sign in to manage the website." : mode === "signup" ? "Only approved admin emails get access after signing up." : "Enter your email and we’ll send a reset link."}</p>
        <form onSubmit={submit}>
          <label className="field">Email address<input name="email" type="email" autoComplete="email" required /></label>
          {mode !== "forgot" && (
            <label className="field">Password<input name="password" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} required minLength={8} /></label>
          )}
          {error && <p className="notice" role="alert">{error}</p>}
          {notice && <p className="notice notice--ok" role="status">{notice}</p>}
          <button className="button" type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}</button>
        </form>
        <div className="auth-links">
          {mode !== "signin" && <button type="button" className="text-button" onClick={() => switchTo("signin")}>Back to sign in</button>}
          {mode === "signin" && <button type="button" className="text-button" onClick={() => switchTo("signup")}>Create account</button>}
          {mode === "signin" && <button type="button" className="text-button" onClick={() => switchTo("forgot")}>Forgot password?</button>}
        </div>
      </div>
    </main>
  );
}
