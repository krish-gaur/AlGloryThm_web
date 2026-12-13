import type { AdminField } from "@/components/admin/EntityForm";
import {
  ANNOUNCEMENT_CATEGORY_LABELS,
  PARTNER_TYPE_LABELS,
} from "@/lib/constants";

/** Overlay stored values onto a field descriptor list for edit forms. */
export function withDefaults(
  fields: AdminField[],
  values: Record<string, string | number | boolean | null | undefined>,
): AdminField[] {
  return fields.map((field) => ({
    ...field,
    defaultValue: values[field.name] !== undefined ? values[field.name] : field.defaultValue,
  }));
}

export const ACCENT_OPTIONS = [
  { value: "violet", label: "Violet" },
  { value: "acid", label: "Acid" },
  { value: "ember", label: "Ember" },
  { value: "lilac", label: "Lilac" },
  { value: "sky", label: "Sky" },
];

export const DOMAIN_ICON_OPTIONS = [
  "BrainCircuit",
  "Bot",
  "ShieldCheck",
  "Blocks",
  "Code2",
  "Cloud",
  "BarChart3",
  "Sparkles",
  "Cpu",
  "Globe",
  "Rocket",
  "Layers",
].map((value) => ({ value, label: value }));

export const PUBLISH_STATUS_OPTIONS = [
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
  { value: "ARCHIVED", label: "Archived" },
];

export const EVENT_MODE_OPTIONS = [
  { value: "OFFLINE", label: "In person" },
  { value: "ONLINE", label: "Online" },
  { value: "HYBRID", label: "Hybrid" },
];

export const REGISTRATION_STATUS_OPTIONS = [
  { value: "OPEN", label: "Open" },
  { value: "PAUSED", label: "Paused" },
  { value: "CLOSED", label: "Closed" },
];

export const APPROVAL_STATUS_OPTIONS = [
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "WAITLISTED", label: "Waitlisted" },
  { value: "CHECKED_IN", label: "Checked in" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
];

export const INQUIRY_STATUS_OPTIONS = [
  { value: "NEW", label: "New" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "MEETING_SCHEDULED", label: "Meeting scheduled" },
  { value: "PROPOSAL_SHARED", label: "Proposal shared" },
  { value: "NEGOTIATION", label: "Negotiation" },
  { value: "WON", label: "Won" },
  { value: "LOST", label: "Lost" },
];

export const ANNOUNCEMENT_CATEGORY_OPTIONS = Object.entries(ANNOUNCEMENT_CATEGORY_LABELS).map(
  ([value, label]) => ({ value, label }),
);

export const PARTNER_TYPE_OPTIONS = Object.entries(PARTNER_TYPE_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export const ROLE_OPTIONS = [
  { value: "ADMIN", label: "Admin" },
  { value: "EVENT_MANAGER", label: "Event Manager" },
  { value: "CONTENT_MANAGER", label: "Content Manager" },
];

export const REGISTRATION_FIELD_TYPE_OPTIONS = [
  { value: "TEXT", label: "Short text" },
  { value: "EMAIL", label: "Email" },
  { value: "PHONE", label: "Phone" },
  { value: "URL", label: "URL" },
  { value: "TEXTAREA", label: "Long text" },
  { value: "SELECT", label: "Select" },
  { value: "CHECKBOX", label: "Checkbox" },
];

export function roleFields(): AdminField[] {
  return [
    { name: "name", label: "Role name", type: "text", required: true },
    { name: "order", label: "Display order", type: "number", min: 0, max: 999, defaultValue: 0 },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      rows: 3,
      full: true,
      help: "Short explanation of what this role owns.",
    },
    { name: "isActive", label: "Active", type: "checkbox", defaultValue: true },
  ];
}

export function memberFields(
  roles: { id: string; name: string }[],
  values?: { roleId?: string },
): AdminField[] {
  return [
    { name: "name", label: "Full name", type: "text", required: true },
    { name: "designation", label: "Designation", type: "text", required: true },
    {
      name: "roleId",
      label: "Team role",
      type: "select",
      required: true,
      options: roles.map((role) => ({ value: role.id, label: role.name })),
      defaultValue: values?.roleId ?? "",
    },
    { name: "displayOrder", label: "Display order", type: "number", min: 0, max: 999, defaultValue: 0 },
    {
      name: "photoUrl",
      label: "Portrait",
      type: "image",
      full: true,
      help: "Square or portrait photo. Leave empty to show an initials tile.",
    },
    { name: "linkedinUrl", label: "LinkedIn URL", type: "url", full: true },
    {
      name: "bio",
      label: "Short bio",
      type: "textarea",
      rows: 4,
      full: true,
    },
    { name: "isFeatured", label: "Featured on homepage", type: "checkbox" },
    { name: "isActive", label: "Active", type: "checkbox", defaultValue: true },
  ];
}

export function domainFields(): AdminField[] {
  return [
    { name: "name", label: "Domain name", type: "text", required: true },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      rows: 4,
      required: true,
      full: true,
    },
    { name: "icon", label: "Icon", type: "select", options: DOMAIN_ICON_OPTIONS, defaultValue: "Sparkles" },
    { name: "accent", label: "Accent colour", type: "select", options: ACCENT_OPTIONS, defaultValue: "violet" },
    { name: "order", label: "Display order", type: "number", min: 0, max: 999, defaultValue: 0 },
    { name: "imageUrl", label: "Cover image", type: "image", full: true },
    { name: "isPublished", label: "Published", type: "checkbox", defaultValue: true },
  ];
}

export function announcementFields(): AdminField[] {
  return [
    { name: "title", label: "Title", type: "text", required: true },
    {
      name: "slug",
      label: "Slug",
      type: "text",
      help: "Optional. Generated from the title when left empty.",
    },
    {
      name: "description",
      label: "Body",
      type: "textarea",
      rows: 10,
      required: true,
      full: true,
    },
    { name: "coverImageUrl", label: "Cover image", type: "image", full: true },
    {
      name: "category",
      label: "Category",
      type: "select",
      options: ANNOUNCEMENT_CATEGORY_OPTIONS,
      defaultValue: "COMMUNITY_NEWS",
    },
    {
      name: "publishedAt",
      label: "Publish date",
      type: "datetime",
      help: "Leave empty to publish immediately when status is Published.",
    },
    { name: "status", label: "Status", type: "select", options: PUBLISH_STATUS_OPTIONS, defaultValue: "DRAFT" },
    { name: "isFeatured", label: "Featured", type: "checkbox" },
    { name: "externalUrl", label: "External link", type: "url", full: true },
  ];
}

export function eventFields(): AdminField[] {
  return [
    { name: "title", label: "Event title", type: "text", required: true, full: true },
    {
      name: "slug",
      label: "Slug",
      type: "text",
      help: "Optional. Changing it changes the public URL.",
    },
    { name: "tagline", label: "Tagline", type: "text" },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      rows: 8,
      required: true,
      full: true,
    },
    { name: "bannerUrl", label: "Banner image", type: "image", full: true },
    { name: "startsAt", label: "Starts at", type: "datetime", required: true },
    { name: "endsAt", label: "Ends at", type: "datetime", required: true },
    { name: "venue", label: "Venue", type: "text" },
    { name: "location", label: "City / location", type: "text" },
    { name: "mode", label: "Format", type: "select", options: EVENT_MODE_OPTIONS, defaultValue: "OFFLINE" },
    {
      name: "capacity",
      label: "Capacity",
      type: "number",
      min: 1,
      help: "Leave empty for unlimited seats.",
    },
    {
      name: "registrationOpensAt",
      label: "Registration opens",
      type: "datetime",
    },
    {
      name: "registrationClosesAt",
      label: "Registration closes",
      type: "datetime",
    },
    {
      name: "registrationStatus",
      label: "Registration status",
      type: "select",
      options: REGISTRATION_STATUS_OPTIONS,
      defaultValue: "CLOSED",
    },
    {
      name: "status",
      label: "Event status",
      type: "select",
      options: PUBLISH_STATUS_OPTIONS,
      defaultValue: "DRAFT",
    },
    { name: "approvalRequired", label: "Require approval", type: "checkbox" },
    { name: "isFeatured", label: "Featured", type: "checkbox" },
    {
      name: "seoTitle",
      label: "SEO title",
      type: "text",
      full: true,
      help: "Optional override for search engines.",
    },
    {
      name: "seoDescription",
      label: "SEO description",
      type: "textarea",
      rows: 2,
      full: true,
    },
  ];
}

export function partnerFields(): AdminField[] {
  return [
    { name: "name", label: "Partner name", type: "text", required: true },
    { name: "slug", label: "Slug", type: "text", help: "Optional." },
    { name: "logoUrl", label: "Logo", type: "image", full: true },
    { name: "websiteUrl", label: "Website", type: "url", full: true },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      rows: 4,
      full: true,
    },
    {
      name: "type",
      label: "Partner type",
      type: "select",
      options: PARTNER_TYPE_OPTIONS,
      defaultValue: "TECHNOLOGY",
    },
    { name: "order", label: "Display order", type: "number", min: 0, max: 999, defaultValue: 0 },
    { name: "isPublished", label: "Published", type: "checkbox", defaultValue: true },
  ];
}

export function packageFields(): AdminField[] {
  return [
    { name: "name", label: "Package name", type: "text", required: true },
    { name: "slug", label: "Slug", type: "text", help: "Optional." },
    {
      name: "priceRupees",
      label: "Price (₹)",
      type: "number",
      required: true,
      min: 0,
      step: "1",
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      rows: 3,
      required: true,
      full: true,
    },
    {
      name: "benefits",
      label: "Benefits",
      type: "textarea",
      rows: 6,
      full: true,
      help: "One benefit per line.",
    },
    { name: "logoPlacements", label: "Logo placements", type: "text", full: true },
    { name: "speakingOpportunities", label: "Speaking opportunities", type: "text", full: true },
    { name: "socialMediaPromotion", label: "Social media promotion", type: "text", full: true },
    { name: "boothOpportunities", label: "Booth opportunities", type: "text", full: true },
    { name: "eventBranding", label: "Event branding", type: "text", full: true },
    { name: "customDeliverables", label: "Custom deliverables", type: "textarea", rows: 3, full: true },
    { name: "order", label: "Display order", type: "number", min: 0, max: 999, defaultValue: 0 },
    { name: "isActive", label: "Active", type: "checkbox", defaultValue: true },
  ];
}

export function navigationFields(): AdminField[] {
  return [
    { name: "label", label: "Label", type: "text", required: true },
    { name: "href", label: "Link", type: "text", required: true, help: "Internal path or full URL." },
    {
      name: "location",
      label: "Location",
      type: "select",
      options: [
        { value: "HEADER", label: "Header" },
        { value: "FOOTER", label: "Footer" },
      ],
      defaultValue: "HEADER",
    },
    { name: "group", label: "Footer group", type: "text", help: "Only used for footer links." },
    { name: "order", label: "Display order", type: "number", min: 0, max: 999, defaultValue: 1 },
    { name: "isExternal", label: "External link", type: "checkbox" },
    { name: "isVisible", label: "Visible", type: "checkbox", defaultValue: true },
  ];
}

export function userCreateFields(): AdminField[] {
  return [
    { name: "name", label: "Full name", type: "text", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    {
      name: "password",
      label: "Temporary password",
      type: "password",
      required: true,
      full: true,
      help: "At least 12 characters. Share it through a secure channel.",
    },
    { name: "role", label: "Role", type: "select", options: ROLE_OPTIONS, defaultValue: "CONTENT_MANAGER" },
  ];
}

export function userEditFields(): AdminField[] {
  return [
    { name: "name", label: "Full name", type: "text", required: true },
    {
      name: "role",
      label: "Role",
      type: "select",
      options: [{ value: "SUPER_ADMIN", label: "Super Admin" }, ...ROLE_OPTIONS],
      required: true,
    },
    { name: "isActive", label: "Account active", type: "checkbox" },
    {
      name: "password",
      label: "Reset password",
      type: "password",
      full: true,
      help: "Leave empty to keep the current password. Resetting signs the user out everywhere.",
    },
  ];
}
