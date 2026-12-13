import type { UserRole } from "@prisma/client";

/**
 * Permission catalogue. Keys are persisted in the database so that the
 * Permissions admin module can display and audit effective access.
 */
export const PERMISSIONS = [
  { key: "dashboard.view", label: "View dashboard", group: "General" },
  { key: "homepage.manage", label: "Manage homepage", group: "Content" },
  { key: "about.manage", label: "Manage About page", group: "Content" },
  { key: "team.manage", label: "Manage team members", group: "Content" },
  { key: "roles.manage", label: "Manage team roles", group: "Content" },
  { key: "ecosystem.manage", label: "Manage ecosystem", group: "Content" },
  { key: "events.manage", label: "Manage events", group: "Events" },
  { key: "registrations.manage", label: "Manage registrations", group: "Events" },
  { key: "announcements.manage", label: "Manage announcements", group: "Content" },
  { key: "partners.manage", label: "Manage partners", group: "Partnerships" },
  { key: "packages.manage", label: "Manage sponsorship packages", group: "Partnerships" },
  { key: "decks.manage", label: "Manage sponsorship decks", group: "Partnerships" },
  { key: "leads.manage", label: "Manage partnership leads", group: "Partnerships" },
  { key: "contact.manage", label: "Manage contact messages", group: "Partnerships" },
  { key: "media.manage", label: "Manage media library", group: "Website" },
  { key: "navigation.manage", label: "Manage navigation", group: "Website" },
  { key: "seo.manage", label: "Manage SEO", group: "Website" },
  { key: "settings.manage", label: "Manage website settings", group: "Website" },
  { key: "users.manage", label: "Manage admin users", group: "Security" },
  { key: "permissions.manage", label: "Manage role permissions", group: "Security" },
  { key: "audit.view", label: "View audit logs", group: "Security" },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

const ALL = PERMISSIONS.map((p) => p.key);

export const ROLE_DEFAULT_PERMISSIONS: Record<UserRole, readonly PermissionKey[]> = {
  SUPER_ADMIN: ALL,
  ADMIN: ALL.filter((key) => key !== "permissions.manage" && key !== "users.manage"),
  EVENT_MANAGER: [
    "dashboard.view",
    "events.manage",
    "registrations.manage",
    "decks.manage",
    "media.manage",
    "leads.manage",
    "partners.manage",
  ],
  CONTENT_MANAGER: [
    "dashboard.view",
    "homepage.manage",
    "about.manage",
    "team.manage",
    "roles.manage",
    "ecosystem.manage",
    "announcements.manage",
    "media.manage",
    "navigation.manage",
    "seo.manage",
  ],
};

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  EVENT_MANAGER: "Event Manager",
  CONTENT_MANAGER: "Content Manager",
};

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  SUPER_ADMIN: "Full control including users and permission matrix.",
  ADMIN: "Complete operational control except user and permission management.",
  EVENT_MANAGER: "Events, registrations, sponsorship decks and partnership leads.",
  CONTENT_MANAGER: "Website content, team, ecosystem, announcements and SEO.",
};
