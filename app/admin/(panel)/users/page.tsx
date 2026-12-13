import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { deleteAdminUser } from "@/lib/actions/admin/users";
import { PageHeader, Card, EmptyTable, StatusPill } from "@/components/admin/UI";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ROLE_LABELS } from "@/lib/permissions";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin users — AlGloryThM Admin", robots: { index: false, follow: false } };

export default async function AdminUsersPage() {
  const session = await requireAdmin("users.manage");
  const users = await db.user.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
      passwordHash: true,
      googleId: true,
    },
  });

  return (
    <div>
      <PageHeader
        title="Admin users"
        description="There is no public administrator sign-up. Create accounts here and share temporary passwords through a secure channel."
        action={{ label: "Create user", href: "/admin/users/new" }}
        secondary={{ label: "Permissions", href: "/admin/permissions" }}
      />

      <Card>
        {users.length === 0 ? (
          <EmptyTable message="No admin users found. Run the bootstrap script to create the first Super Admin." />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Sign-in</th>
                  <th>Last login</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <p className="font-semibold">
                        {user.name}
                        {user.id === session.user.id && (
                          <span className="ml-1.5 font-mono text-[0.52rem] uppercase text-ink/40">you</span>
                        )}
                      </p>
                      <p className="text-[0.66rem] text-ink/50">{user.email}</p>
                    </td>
                    <td className="text-xs">{ROLE_LABELS[user.role]}</td>
                    <td className="font-mono text-[0.58rem] uppercase text-ink/50">
                      {user.passwordHash && user.googleId ? "Password + Google" : user.googleId ? "Google" : "Password"}
                    </td>
                    <td className="font-mono text-[0.6rem]">{formatDateTime(user.lastLoginAt)}</td>
                    <td><StatusPill status={user.isActive ? "ACTIVE" : "ARCHIVED"} /></td>
                    <td>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Link href={`/admin/users/${user.id}`} className="btn btn-sm">Edit</Link>
                        {user.id !== session.user.id && (
                          <DeleteButton
                            action={deleteAdminUser}
                            id={user.id}
                            compact
                            confirmText={`Delete the account for ${user.email}?`}
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <p className="mt-4 text-xs leading-relaxed text-ink/45">
        Google sign-in is only available for accounts provisioned here with a matching Google email address. It never
        creates an account automatically. Roles are permission sets; Super Admin always has full access.
      </p>
    </div>
  );
}
