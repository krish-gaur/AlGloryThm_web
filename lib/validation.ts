import { z } from "zod";

const trimmed = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .min(min, `${label} is required`)
    .max(max, `${label} is too long`);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => (value ? value : undefined));

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined))
  .refine((value) => !value || /^https?:\/\/[^\s]+$/i.test(value), {
    message: "Enter a valid URL starting with http:// or https://",
  });

const checkbox = z
  .union([z.literal("on"), z.literal("true"), z.literal("1"), z.boolean()])
  .nullish()
  .transform((value) => value === "on" || value === "true" || value === "1" || value === true);

export const emailSchema = z.string().trim().toLowerCase().email("Enter a valid email address");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required").max(200),
  next: z.string().optional(),
});

// ── Team ────────────────────────────────────────────────────────────
export const teamRoleSchema = z.object({
  name: trimmed(2, 80, "Role name"),
  description: optionalText(500),
  order: z.coerce.number().int().min(0).max(999).default(0),
  isActive: checkbox,
});

export const teamMemberSchema = z.object({
  name: trimmed(2, 120, "Name"),
  designation: trimmed(2, 120, "Designation"),
  roleId: z.string().uuid("Select a role"),
  photoUrl: optionalText(500),
  linkedinUrl: optionalUrl,
  bio: optionalText(2000),
  displayOrder: z.coerce.number().int().min(0).max(999).default(0),
  isFeatured: checkbox,
  isActive: checkbox,
});

// ── Ecosystem ───────────────────────────────────────────────────────
export const ecosystemDomainSchema = z.object({
  name: trimmed(2, 120, "Domain name"),
  description: trimmed(10, 600, "Description"),
  imageUrl: optionalText(500),
  icon: trimmed(1, 60, "Icon"),
  accent: z.enum(["violet", "acid", "ember", "lilac", "sky"]).default("violet"),
  order: z.coerce.number().int().min(0).max(999).default(0),
  isPublished: checkbox,
});

// ── Events ──────────────────────────────────────────────────────────
const dateTime = z
  .string()
  .trim()
  .min(1, "Date and time are required")
  .refine((value) => !Number.isNaN(new Date(value).getTime()), "Enter a valid date and time");

export const eventSchema = z
  .object({
    title: trimmed(3, 160, "Title"),
    slug: optionalText(120),
    tagline: optionalText(180),
    description: trimmed(20, 20000, "Description"),
    bannerUrl: optionalText(500),
    startsAt: dateTime,
    endsAt: dateTime,
    venue: optionalText(200),
    location: optionalText(200),
    mode: z.enum(["ONLINE", "OFFLINE", "HYBRID"]).default("OFFLINE"),
    capacity: z
      .string()
      .optional()
      .transform((value) => (value && value.trim() !== "" ? Number(value) : undefined))
      .refine((value) => value === undefined || (Number.isInteger(value) && value > 0), "Capacity must be a positive whole number"),
    registrationOpensAt: optionalText(40),
    registrationClosesAt: optionalText(40),
    registrationStatus: z.enum(["OPEN", "CLOSED", "PAUSED"]).default("CLOSED"),
    approvalRequired: checkbox,
    isFeatured: checkbox,
    status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
    domainIds: z.array(z.string()).default([]),
    seoTitle: optionalText(70),
    seoDescription: optionalText(180),
  })
  .refine((data) => new Date(data.endsAt) > new Date(data.startsAt), {
    message: "End time must be after start time",
    path: ["endsAt"],
  })
  .refine(
    (data) =>
      !data.registrationOpensAt ||
      !data.registrationClosesAt ||
      new Date(data.registrationClosesAt) > new Date(data.registrationOpensAt),
    { message: "Registration close must be after registration open", path: ["registrationClosesAt"] },
  );

export const agendaItemSchema = z.object({
  timeLabel: trimmed(1, 60, "Time"),
  title: trimmed(2, 160, "Title"),
  description: optionalText(600),
  speakerName: optionalText(120),
  order: z.coerce.number().int().default(0),
});

export const speakerSchema = z.object({
  name: trimmed(2, 120, "Name"),
  title: optionalText(120),
  organization: optionalText(120),
  bio: optionalText(1000),
  photoUrl: optionalText(500),
  linkedinUrl: optionalUrl,
  order: z.coerce.number().int().default(0),
});

export const faqSchema = z.object({
  question: trimmed(5, 300, "Question"),
  answer: trimmed(5, 2000, "Answer"),
  order: z.coerce.number().int().default(0),
});

export const galleryImageSchema = z.object({
  url: z.string().trim().min(1, "Choose an image"),
  altText: optionalText(200),
  order: z.coerce.number().int().default(0),
});

export const registrationFieldSchema = z.object({
  label: trimmed(2, 120, "Field label"),
  type: z.enum(["TEXT", "EMAIL", "PHONE", "URL", "TEXTAREA", "SELECT", "CHECKBOX"]).default("TEXT"),
  placeholder: optionalText(120),
  helpText: optionalText(240),
  options: optionalText(600),
  required: checkbox,
  order: z.coerce.number().int().default(0),
});

// ── Announcements ───────────────────────────────────────────────────
export const announcementSchema = z.object({
  title: trimmed(3, 160, "Title"),
  slug: optionalText(120),
  description: trimmed(10, 8000, "Description"),
  coverImageUrl: optionalText(500),
  category: z
    .enum(["COMMUNITY_NEWS", "EVENT_ANNOUNCEMENT", "OPPORTUNITY", "PARTNERSHIP", "IMPORTANT_UPDATE"])
    .default("COMMUNITY_NEWS"),
  publishedAt: optionalText(40),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  isFeatured: checkbox,
  externalUrl: optionalUrl,
});

// ── Partners / packages / decks ─────────────────────────────────────
export const partnerSchema = z.object({
  name: trimmed(2, 120, "Partner name"),
  slug: optionalText(120),
  logoUrl: optionalText(500),
  websiteUrl: optionalUrl,
  description: optionalText(800),
  type: z
    .enum(["TECHNOLOGY", "CORPORATE", "STARTUP", "DEVELOPER_PLATFORM", "EDUCATION", "VENTURE_CAPITAL", "COMMUNITY", "SPONSOR"])
    .default("TECHNOLOGY"),
  isPublished: checkbox,
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export const sponsorshipPackageSchema = z.object({
  name: trimmed(2, 120, "Package name"),
  slug: optionalText(120),
  priceRupees: z
    .string()
    .trim()
    .min(1, "Price is required")
    .refine((value) => Number.isFinite(Number(value)) && Number(value) >= 0, "Price must be a number"),
  description: trimmed(5, 1000, "Description"),
  benefits: z.array(z.string()).default([]),
  logoPlacements: optionalText(200),
  speakingOpportunities: optionalText(200),
  socialMediaPromotion: optionalText(200),
  boothOpportunities: optionalText(200),
  eventBranding: optionalText(200),
  customDeliverables: optionalText(1000),
  order: z.coerce.number().int().min(0).max(999).default(0),
  isActive: checkbox,
});

export const deckSchema = z.object({
  title: trimmed(3, 160, "Title"),
  description: optionalText(600),
  isPublic: checkbox,
  eventId: optionalText(60),
  replacesId: optionalText(60),
});

// ── Leads ───────────────────────────────────────────────────────────
export const inquiryStatusSchema = z.enum([
  "NEW",
  "CONTACTED",
  "MEETING_SCHEDULED",
  "PROPOSAL_SHARED",
  "NEGOTIATION",
  "WON",
  "LOST",
]);

export const leadUpdateSchema = z.object({
  status: inquiryStatusSchema,
  internalNotes: optionalText(4000),
});

// ── Homepage / pages / settings ─────────────────────────────────────
export const homepageSectionSchema = z.object({
  eyebrow: optionalText(80),
  heading: trimmed(1, 200, "Heading"),
  body: optionalText(1200),
  imageUrl: optionalText(500),
  ctaLabel: optionalText(60),
  ctaHref: optionalText(300),
  secondaryCtaLabel: optionalText(60),
  secondaryCtaHref: optionalText(300),
  isEnabled: checkbox,
  order: z.coerce.number().int().min(0).max(99).default(0),
});

export const pageSectionSchema = z.object({
  eyebrow: optionalText(80),
  heading: trimmed(1, 200, "Heading"),
  body: optionalText(6000),
  imageUrl: optionalText(500),
  isEnabled: checkbox,
  order: z.coerce.number().int().min(0).max(99).default(0),
});

export const pageSchema = z.object({
  title: trimmed(2, 160, "Title"),
  body: trimmed(1, 40000, "Body"),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("PUBLISHED"),
});

export const settingSchema = z.object({
  key: trimmed(1, 80, "Key"),
  value: z.string().max(4000).default(""),
  group: z.string().trim().max(60).default("general"),
  type: z.enum(["text", "textarea", "url", "email", "boolean"]).default("text"),
});

export const navigationItemSchema = z.object({
  label: trimmed(1, 60, "Label"),
  href: trimmed(1, 300, "Href"),
  location: z.enum(["HEADER", "FOOTER"]).default("HEADER"),
  group: optionalText(60),
  order: z.coerce.number().int().min(0).max(999).default(0),
  isExternal: checkbox,
  isVisible: checkbox,
});

export const seoSchema = z.object({
  title: optionalText(70),
  description: optionalText(180),
  ogImageUrl: optionalText(500),
  canonicalUrl: optionalUrl,
  noIndex: checkbox,
});

// ── Users ───────────────────────────────────────────────────────────
export const adminUserCreateSchema = z.object({
  name: trimmed(2, 120, "Name"),
  email: emailSchema,
  password: z.string().min(12, "Password must be at least 12 characters").max(200),
  role: z.enum(["ADMIN", "EVENT_MANAGER", "CONTENT_MANAGER"]).default("CONTENT_MANAGER"),
});

export const adminUserUpdateSchema = z.object({
  name: trimmed(2, 120, "Name"),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "EVENT_MANAGER", "CONTENT_MANAGER"]),
  isActive: checkbox,
  password: z
    .string()
    .max(200)
    .optional()
    .transform((value) => (value ? value : undefined)),
});

// ── Public forms ────────────────────────────────────────────────────
export const registrationSchema = z.object({
  fullName: trimmed(2, 120, "Full name"),
  email: emailSchema,
  phone: z
    .string()
    .trim()
    .max(25)
    .optional()
    .transform((value) => (value ? value : undefined))
    .refine((value) => !value || /^[+()\-\s\d]{6,25}$/.test(value), "Enter a valid phone number"),
  organization: optionalText(160),
  designation: optionalText(160),
  linkedinUrl: optionalUrl,
});

export const inquirySchema = z.object({
  companyName: trimmed(2, 160, "Company name"),
  contactName: trimmed(2, 120, "Contact person"),
  email: emailSchema,
  phone: z
    .string()
    .trim()
    .max(25)
    .optional()
    .transform((value) => (value ? value : undefined))
    .refine((value) => !value || /^[+()\-\s\d]{6,25}$/.test(value), "Enter a valid phone number"),
  website: optionalUrl,
  partnershipType: z
    .enum(["TECHNOLOGY", "CORPORATE", "STARTUP", "DEVELOPER_PLATFORM", "EDUCATION", "VENTURE_CAPITAL", "COMMUNITY", "EVENT_SPONSORSHIP", "KNOWLEDGE"])
    .default("CORPORATE"),
  eventId: optionalText(60),
  packageId: optionalText(60),
  budget: optionalText(80),
  message: trimmed(20, 4000, "Message"),
});

export const contactSchema = z.object({
  name: trimmed(2, 120, "Name"),
  email: emailSchema,
  subject: trimmed(3, 160, "Subject"),
  message: trimmed(10, 4000, "Message"),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(12, "Password must be at least 12 characters").max(200),
});

/** Convert a form's comma/newline separated string into a clean list. */
export function splitList(value: FormDataEntryValue | null): string[] {
  if (typeof value !== "string") return [];
  return value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function formToObject(formData: FormData): Record<string, FormDataEntryValue | FormDataEntryValue[]> {
  const result: Record<string, FormDataEntryValue | FormDataEntryValue[]> = {};
  for (const key of new Set(formData.keys())) {
    const values = formData.getAll(key);
    result[key] = values.length > 1 ? values : (values[0] ?? "");
  }
  return result;
}
