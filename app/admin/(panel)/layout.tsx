import { redirect } from "next/navigation";
import { getSession, getPermissions } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  const permissions = Array.from(await getPermissions(session.user.role));

  return (
    <AdminShell session={session} permissions={permissions}>
      {children}
    </AdminShell>
  );
}
