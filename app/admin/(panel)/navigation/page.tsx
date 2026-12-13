import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { deleteNavigationItem } from "@/lib/actions/admin/content";
import { PageHeader, Card, EmptyTable, StatusPill } from "@/components/admin/UI";
import { DeleteButton } from "@/components/admin/DeleteButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Navigation — AlGloryThM Admin" };

export default async function AdminNavigationPage() {
  await requireAdmin("navigation.manage");
  const items = await db.navigationItem.findMany({
    orderBy: [{ location: "asc" }, { group: "asc" }, { order: "asc" }],
  });

  const header = items.filter((item) => item.location === "HEADER");
  const footer = items.filter((item) => item.location === "FOOTER");

  return (
    <div>
      <PageHeader
        title="Navigation"
        description="Header and footer links are data-driven. Hiding an item removes it from the public site without deleting it."
        action={{ label: "New link", href: "/admin/navigation/new" }}
      />

      {[
        { title: "Header", rows: header },
        { title: "Footer", rows: footer },
      ].map((section) => (
        <Card key={section.title} title={section.title} className="mb-5">
          {section.rows.length === 0 ? (
            <EmptyTable message={`No ${section.title.toLowerCase()} links.`} />
          ) : (
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Label</th>
                    <th>Link</th>
                    <th>Group</th>
                    <th>Order</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {section.rows.map((item) => (
                    <tr key={item.id}>
                      <td className="font-semibold">{item.label}</td>
                      <td className="font-mono text-[0.62rem]">
                        {item.href}
                        {item.isExternal && <span className="ml-1 text-ink/40">external</span>}
                      </td>
                      <td className="text-xs">{item.group ?? "—"}</td>
                      <td className="font-mono text-xs">{item.order}</td>
                      <td>
                        <StatusPill status={item.isVisible ? "ACTIVE" : "ARCHIVED"} />
                      </td>
                      <td>
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <Link href={`/admin/navigation/${item.id}`} className="btn btn-sm">Edit</Link>
                          <DeleteButton
                            action={deleteNavigationItem}
                            id={item.id}
                            compact
                            confirmText={`Delete the link "${item.label}"?`}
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
      ))}
    </div>
  );
}
