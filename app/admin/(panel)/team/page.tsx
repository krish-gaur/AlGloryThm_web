import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { archiveTeamMember, deleteTeamMember } from "@/lib/actions/admin/team";
import { PageHeader, Card, EmptyTable, StatusPill } from "@/components/admin/UI";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ToggleButton } from "@/components/admin/ToggleButton";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Team members — AlGloryThM Admin" };

export default async function AdminTeamPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; archived?: string }>;
}) {
  await requireAdmin("team.manage");
  const params = await searchParams;
  const showArchived = params.archived === "1";
  const query = (params.q ?? "").trim();

  const members = await db.teamMember.findMany({
    where: {
      isArchived: showArchived,
      ...(query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" as const } },
              { designation: { contains: query, mode: "insensitive" as const } },
            ],
          }
        : {}),
    },
    include: { role: true },
    orderBy: [{ role: { order: "asc" } }, { displayOrder: "asc" }, { name: "asc" }],
  });

  return (
    <div>
      <PageHeader
        title="Team members"
        description="People are only published when you add them. The initial site intentionally ships with an empty team."
        action={{ label: "Add member", href: "/admin/team/new" }}
        secondary={{ label: "Team roles", href: "/admin/team-roles" }}
      />

      <Card>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <form className="flex flex-1 flex-wrap gap-2" action="/admin/team">
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search name or designation"
              className="input max-w-xs"
            />
            {showArchived && <input type="hidden" name="archived" value="1" />}
            <button className="btn btn-sm">Search</button>
          </form>
          <Link href={showArchived ? "/admin/team" : "/admin/team?archived=1"} className="btn btn-sm">
            {showArchived ? "View active team" : "View archive"}
          </Link>
        </div>

        {members.length === 0 ? (
          <EmptyTable
            message={
              showArchived
                ? "No archived members."
                : "No team members yet. Add founders, leads and managers when the names are confirmed."
            }
            action={showArchived ? undefined : { label: "Add the first member", href: "/admin/team/new" }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Designation</th>
                  <th>Role</th>
                  <th>Order</th>
                  <th>Flags</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <p className="font-semibold">{member.name}</p>
                      <p className="font-mono text-[0.58rem] text-ink/40">Added {formatDate(member.createdAt)}</p>
                    </td>
                    <td>{member.designation}</td>
                    <td>{member.role.name}</td>
                    <td className="font-mono text-xs">{member.displayOrder}</td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {member.isFeatured && <StatusPill status="FEATURED" />}
                        <StatusPill status={member.isActive ? "ACTIVE" : "ARCHIVED"} />
                      </div>
                    </td>
                    <td>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Link href={`/admin/team/${member.id}`} className="btn btn-sm">
                          Edit
                        </Link>
                        <ToggleButton
                          action={archiveTeamMember}
                          id={member.id}
                          label="Archive"
                          activeLabel="Restore"
                          active={member.isArchived}
                        />
                        <DeleteButton
                          action={deleteTeamMember}
                          id={member.id}
                          compact
                          confirmText={`Permanently delete ${member.name}? Archive is safer for historic records.`}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
