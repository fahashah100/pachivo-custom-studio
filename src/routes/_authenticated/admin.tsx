import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AdminShell, NoAccess } from "@/admin/shell";
import { supabase } from "@/integrations/supabase/client";

// The admin panel frame. The database refuses every change from accounts that are not admins;
// this check only decides which screen to show.
export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    return { isAdmin: data === true };
  },
  head: () => ({ meta: [{ title: "Admin | PACHIVO" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const { user, isAdmin } = Route.useRouteContext();
  if (!isAdmin) return <NoAccess email={user.email} />;
  return <AdminShell email={user.email}><Outlet /></AdminShell>;
}
