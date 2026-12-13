import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { saveRolePermissions } from "@/lib/actions/admin/users";
import { PageHeader, Card } from "@/components/admin/UI";
import { PermissionForm } from "@/components/admin/PermissionForm";
import { ROLE_DESCRIPTIONS, ROLE_LABELS, PERMISSIONS } from "@/lib/permissions";
import type { UserRole } from "@prisma/client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Role permissions — AlGloryThM Admin", robots: { index: false, follow: false } };

const ROLES: UserRole[] = ["SUPER_ADMIN", "ADMIN", "EVENT_MANAGER", "CONTENT_MANAGER"];

export default async function AdminPermissionsPage() {
  await requireAdmin("permissions.manage");
  const rows = await db.rolePermission.findMany({ include: { permission: true } });

  return (
    <div>
      <PageHeader
        title="Role permissions"
        description="Granular access control, persisted in the database. Changes take effect on the next request for affected users."
        secondary={{ label: "Admin users", href: "/admin/users" }}
      />

      <div className="space-y-5">
        {ROLES.map((role) => {
          const granted = rows.filter((row) => row.role === role).map((row) => row.permission.key);
          return (
            <Card
              key={role}
              title={ROLE_LABELS[role]}
              description={ROLE_DESCRIPTIONS[role]}
              action={
                <span className="font-mono text-[0.58rem] uppercase tracking-[0.1em] text-ink/40">
                  {role === "SUPER_ADMIN" ? "Fixed" : `${granted.length} of ${PERMISSIONS.length}`}
                </span>
              }
            >
              <PermissionForm
                action={saveRolePermissions}
                role={role}
                permissions={PERMISSIONS.map((permission) => ({ ...permission }))}
                granted={granted}
                disabled={role === "SUPER_ADMIN"}
              />
            </Card>
          );
        })}
      </div>

      <p className="mt-5 max-w-2xl text-xs leading-relaxed text-ink/45">
        ADMIN cannot manage users or permissions by default. EVENT_MANAGER focuses on events, registrations and
        partnerships. CONTENT_MANAGER focuses on editorial content and SEO. These defaults are editable except for
        Super Admin.
      </p>
    </div>
  );
}
