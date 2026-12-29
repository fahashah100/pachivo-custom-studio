import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Set a new password | PACHIVO" }, { name: "robots", content: "noindex" }] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password") ?? "");
    setBusy(true);
    setError("");
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      setError("This reset link has expired or was already used. Request a new one from the sign-in page.");
      setBusy(false);
      return;
    }
    const { error: problem } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (problem) setError(problem.message);
    else await navigate({ to: "/admin", replace: true });
  }

  return (
    <main className="auth-page" id="main">
      <div className="auth-card">
        <img src="/images/pachivo-logo-hq.webp" alt="PACHIVO" width={1859} height={390} />
        <h1>New password</h1>
        <p>Choose a new password for your account.</p>
        <form onSubmit={submit}>
          <label className="field">New password<input name="password" type="password" autoComplete="new-password" required minLength={8} /></label>
          {error && <p className="notice" role="alert">{error}</p>}
          <button className="button" type="submit" disabled={busy}>{busy ? "Saving…" : "Save password"}</button>
        </form>
      </div>
    </main>
  );
}
