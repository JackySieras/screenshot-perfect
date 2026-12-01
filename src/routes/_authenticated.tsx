import { createFileRoute, Navigate, Outlet, redirect } from "@tanstack/react-router";
import { useSession } from "@/features/auth/session";
import { AppShell } from "@/features/shell/AppShell";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: () => {
    if (!useSession.getState().staff) throw redirect({ to: "/" });
  },
  component: Authenticated,
});

function Authenticated() {
  const staff = useSession((s) => s.staff);
  if (!staff) return <Navigate to="/" />;
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
