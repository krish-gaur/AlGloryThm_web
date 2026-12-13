"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronRight,
  FileText,
  FolderOpen,
  Gauge,
  Handshake,
  ImageIcon,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Search,
  Settings,
  Shield,
  Sparkles,
  Tags,
  Ticket,
  Users,
  X,
} from "lucide-react";
import type { AdminSession } from "@/lib/auth/session";
import { cn } from "@/lib/utils";
import { ROLE_LABELS } from "@/lib/permissions";
import { signOut } from "@/lib/actions/auth";

type NavItem = { label: string; href: string; icon: keyof typeof ICONS };
type NavGroup = { label: string; items: NavItem[] };

const ICONS = {
  LayoutDashboard,
  Layout: LayoutDashboard,
  Sparkles,
  BookOpen,
  Users,
  Tags,
  CalendarDays,
  Ticket,
  FileText,
  Handshake,
  Package,
  FolderOpen,
  MessageSquare,
  ImageIcon,
  Link2,
  Search,
  Settings,
  Shield,
  Activity,
  Gauge,
};

const NAV: NavGroup[] = [
  { label: "Overview", items: [{ label: "Dashboard", href: "/admin", icon: "LayoutDashboard" }] },
  {
    label: "Website content",
    items: [
      { label: "Homepage", href: "/admin/homepage", icon: "Sparkles" },
      { label: "About page", href: "/admin/about", icon: "BookOpen" },
      { label: "Team members", href: "/admin/team", icon: "Users" },
      { label: "Team roles", href: "/admin/team-roles", icon: "Tags" },
      { label: "Ecosystem", href: "/admin/ecosystem", icon: "Gauge" },
      { label: "Announcements", href: "/admin/announcements", icon: "FileText" },
    ],
  },
  {
    label: "Events",
    items: [
      { label: "Events", href: "/admin/events", icon: "CalendarDays" },
      { label: "Registrations", href: "/admin/registrations", icon: "Ticket" },
    ],
  },
  {
    label: "Partnerships",
    items: [
      { label: "Partners", href: "/admin/partners", icon: "Handshake" },
      { label: "Packages", href: "/admin/packages", icon: "Package" },
      { label: "Sponsorship decks", href: "/admin/decks", icon: "FolderOpen" },
      { label: "Partnership leads", href: "/admin/leads", icon: "MessageSquare" },
      { label: "Contact messages", href: "/admin/contact", icon: "MessageSquare" },
    ],
  },
  {
    label: "Website",
    items: [
      { label: "Media library", href: "/admin/media", icon: "ImageIcon" },
      { label: "Navigation", href: "/admin/navigation", icon: "Link2" },
      { label: "SEO metadata", href: "/admin/seo", icon: "Search" },
      { label: "Settings", href: "/admin/settings", icon: "Settings" },
    ],
  },
  {
    label: "System",
    items: [
      { label: "Admin users", href: "/admin/users", icon: "Shield" },
      { label: "Permissions", href: "/admin/permissions", icon: "Shield" },
      { label: "Audit logs", href: "/admin/audit-logs", icon: "Activity" },
    ],
  },
];

export function AdminShell({
  session,
  permissions,
  children,
}: {
  session: AdminSession;
  permissions: string[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const allowed = new Set(permissions);

  const NAV_PERMISSION: Record<string, string> = {
    "/admin/homepage": "homepage.manage",
    "/admin/about": "about.manage",
    "/admin/team": "team.manage",
    "/admin/team-roles": "roles.manage",
    "/admin/ecosystem": "ecosystem.manage",
    "/admin/announcements": "announcements.manage",
    "/admin/events": "events.manage",
    "/admin/registrations": "registrations.manage",
    "/admin/partners": "partners.manage",
    "/admin/packages": "packages.manage",
    "/admin/decks": "decks.manage",
    "/admin/leads": "leads.manage",
    "/admin/contact": "contact.manage",
    "/admin/media": "media.manage",
    "/admin/navigation": "navigation.manage",
    "/admin/seo": "seo.manage",
    "/admin/settings": "settings.manage",
    "/admin/users": "users.manage",
    "/admin/permissions": "permissions.manage",
    "/admin/audit-logs": "audit.view",
  };

  const groups = NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      const required = NAV_PERMISSION[item.href];
      return !required || allowed.has(required) || session.user.role === "SUPER_ADMIN";
    }),
  })).filter((group) => group.items.length > 0);

  const sidebar = (
    <div className="flex h-full flex-col bg-ink text-paper">
      <div className="border-b border-paper/15 px-5 py-4">
        <Link href="/admin" className="block">
          <span className="display text-xl">AlGloryThM</span>
          <span className="mono-label mt-1 block text-[0.5rem] text-acid">Admin operating system</span>
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4 scrollbar-thin" aria-label="Admin">
        {groups.map((group) => (
          <div key={group.label} className="mb-5">
            <p className="mono-label mb-2 px-2 text-[0.48rem] text-paper/35">{group.label}</p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = ICONS[item.icon];
                const active =
                  item.href === "/admin" ? pathname === "/admin" : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-center gap-2.5 px-2 py-2 text-[0.8rem] transition-colors",
                        active ? "bg-acid text-ink" : "text-paper/75 hover:bg-paper/10 hover:text-paper",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                      {active && <ChevronRight className="ml-auto h-3 w-3" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-paper/15 p-3">
        <div className="flex items-center gap-2.5 px-2 py-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-paper/40 font-mono text-[0.6rem]">
            {session.user.name.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold">{session.user.name}</p>
            <p className="mono-label truncate text-[0.45rem] text-paper/45">{ROLE_LABELS[session.user.role]}</p>
          </div>
        </div>
        <form action={signOut}>
          <button
            type="submit"
            className="mt-1 flex w-full items-center gap-2 px-2 py-2 text-left text-[0.7rem] text-paper/60 transition-colors hover:text-ember"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="admin-shell min-h-screen">
      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r-2 border-ink lg:block">{sidebar}</aside>

        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-ink/60" onClick={() => setOpen(false)} aria-hidden="true" />
            <div className="absolute left-0 top-0 h-full w-64 border-r-2 border-ink bg-ink">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="absolute right-2 top-3 p-2 text-paper"
                aria-label="Close admin menu"
              >
                <X className="h-5 w-5" />
              </button>
              {sidebar}
            </div>
          </div>
        )}

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b-2 border-ink bg-paper px-4 py-3 lg:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex items-center gap-1.5 border-2 border-ink px-2.5 py-1.5 font-mono text-[0.6rem] uppercase lg:hidden"
                aria-label="Open admin menu"
              >
                <Menu className="h-3.5 w-3.5" /> Menu
              </button>
              <p className="mono-label hidden text-[0.55rem] text-ink/45 sm:block">
                AlGloryThM / admin / {ROLE_LABELS[session.user.role]}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/"
                target="_blank"
                className="flex items-center gap-1.5 border-2 border-ink px-2.5 py-1.5 font-mono text-[0.6rem] uppercase hover:bg-acid"
              >
                View site <ArrowUpRight className="h-3 w-3" />
              </Link>
              <span className="hidden border-2 border-ink bg-paper px-2.5 py-1.5 font-mono text-[0.6rem] uppercase sm:inline-block">
                {session.user.email}
              </span>
            </div>
          </header>
          <main className="px-4 py-6 lg:px-8 lg:py-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
