import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ExternalLink, FileText, Image as ImageIcon, LogOut, Package, Settings, Star } from "lucide-react";
import type { ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  };
}

export function AdminShell({ email, children }: { email: string; children: ReactNode }) {
  const signOut = useSignOut();
  const active = { className: "is-active" };
  return (
    <div className="admin">
      <nav className="admin-side" aria-label="Admin sections">
        <img src="/images/pachivo-logo-hq.webp" alt="PACHIVO admin" width={1859} height={390} />
        <Link to="/admin" activeOptions={{ exact: true }} activeProps={active}><Settings aria-hidden="true" /> Settings</Link>
        <Link to="/admin/pages" activeProps={active}><FileText aria-hidden="true" /> Page texts</Link>
        <Link to="/admin/products" activeProps={active}><Package aria-hidden="true" /> Products</Link>
        <Link to="/admin/portfolio" activeProps={active}><ImageIcon aria-hidden="true" /> Portfolio</Link>
        <Link to="/admin/reviews" activeProps={active}><Star aria-hidden="true" /> Reviews</Link>
        <div className="admin-side-end">
          <small>{email}</small>
          <a href="/" target="_blank" rel="noreferrer"><ExternalLink aria-hidden="true" /> View site</a>
          <button type="button" onClick={() => void signOut()}><LogOut aria-hidden="true" /> Sign out</button>
        </div>
      </nav>
      <main className="admin-main" id="main">{children}</main>
    </div>
  );
}

export function NoAccess({ email }: { email: string }) {
  const signOut = useSignOut();
  return (
    <main className="auth-page" id="main">
      <div className="auth-card">
        <h1>No admin access</h1>
        <p>{email} is signed in but is not an admin of this website.</p>
        <div className="admin-actions">
          <button className="button" type="button" onClick={() => void signOut()}>Sign out</button>
          <a className="text-button" href="/">Back to the site</a>
        </div>
      </div>
    </main>
  );
}
