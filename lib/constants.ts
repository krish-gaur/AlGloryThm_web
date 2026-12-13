import type { AnnouncementCategory, UserRole } from "@prisma/client";

export const SITE = {
  name: "AlGloryThM",
  fullName: "AlGloryThM",
  tagline: "A technology community built on curiosity, craft and collaboration.",
} as const;

export const ANNOUNCEMENT_CATEGORY_LABELS: Record<AnnouncementCategory, string> = {
  COMMUNITY_NEWS: "Community News",
  EVENT_ANNOUNCEMENT: "Event Announcements",
  OPPORTUNITY: "Opportunities",
  PARTNERSHIP: "Partnerships",
  IMPORTANT_UPDATE: "Important Updates",
};

export const PUBLISH_STATUS_LABELS: Record<string, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  ARCHIVED: "Archived",
};

export const EVENT_STATUS_LABELS: Record<string, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  ARCHIVED: "Archived",
};

export const EVENT_MODE_LABELS: Record<string, string> = {
  ONLINE: "Online",
  OFFLINE: "In person",
  HYBRID: "Hybrid",
};

export const REGISTRATION_STATUS_LABELS: Record<string, string> = {
  OPEN: "Open",
  CLOSED: "Closed",
  PAUSED: "Paused",
};

export const APPROVAL_LABELS: Record<string, string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  WAITLISTED: "Waitlisted",
  CANCELLED: "Cancelled",
  CHECKED_IN: "Checked in",
};

export const INQUIRY_STATUS_LABELS: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  MEETING_SCHEDULED: "Meeting scheduled",
  PROPOSAL_SHARED: "Proposal shared",
  NEGOTIATION: "Negotiation",
  WON: "Won",
  LOST: "Lost",
};

export const PARTNERSHIP_TYPE_LABELS: Record<string, string> = {
  TECHNOLOGY: "Technology company",
  CORPORATE: "Corporate organisation",
  STARTUP: "Startup",
  DEVELOPER_PLATFORM: "Developer platform",
  EDUCATION: "Education organisation",
  VENTURE_CAPITAL: "Venture capital",
  COMMUNITY: "Technology community",
  EVENT_SPONSORSHIP: "Event sponsorship",
  KNOWLEDGE: "Knowledge partnership",
};

export const PARTNER_TYPE_LABELS: Record<string, string> = {
  TECHNOLOGY: "Technology",
  CORPORATE: "Corporate",
  STARTUP: "Startup",
  DEVELOPER_PLATFORM: "Developer platform",
  EDUCATION: "Education",
  VENTURE_CAPITAL: "Venture capital",
  COMMUNITY: "Community",
  SPONSOR: "Sponsor",
};

export const ROLE_ORDER: UserRole[] = ["SUPER_ADMIN", "ADMIN", "EVENT_MANAGER", "CONTENT_MANAGER"];

export const HOMEPAGE_SECTIONS = [
  { key: "hero", heading: "Build loud.\nLearn in public.\nShip together." },
  { key: "intro", heading: "A community for people who make things with technology." },
  { key: "featured-events", heading: "Flagship experiences" },
  { key: "upcoming-events", heading: "What is next" },
  { key: "announcements", heading: "From the community" },
  { key: "ecosystem", heading: "Eight domains. One ecosystem." },
  { key: "leadership", heading: "The people behind the work" },
  { key: "partners", heading: "Built with collaborators" },
  { key: "partner-cta", heading: "Put your brand in the room where builders gather." },
] as const;

export const ACCENTS = ["violet", "acid", "ember", "lilac", "sky"] as const;

export const PAGE_SECTIONS = {
  about: [
    {
      sectionKey: "story",
      heading: "Our story",
      body: `AlGloryThM is a technology community built for people who learn by making. We bring together students, engineers, designers, researchers and founders around a shared belief: the fastest way to understand technology is to build with it in the open.

We started with a simple observation. Most technology communities optimise for attendance. We wanted to optimise for outcomes — people leaving a session with something working, something published or someone new to build with.

Today the community runs across eight technology domains, from artificial intelligence and cybersecurity to cloud, data and emerging platforms. Every event, announcement and partnership is managed through this site so the record stays public and the work stays accountable.

This is a young community. We publish what we have done, not what we hope to be.`,
    },
    {
      sectionKey: "mission",
      heading: "Mission",
      body: `Make serious technical learning accessible, practical and collaborative. Give builders a room where curiosity is welcome and execution is expected.`,
    },
    {
      sectionKey: "vision",
      heading: "Vision",
      body: `A connected network of builders across domains who treat community as infrastructure — where knowledge is shared in public and the next generation of technologists is trained by doing.`,
    },
    {
      sectionKey: "what-we-do",
      heading: "What we do",
      body: `We host sessions, workshops and community programs where people build together. We publish announcements, resources and event outcomes so the knowledge outlives the room.

We work with partners on events, technical programs and knowledge initiatives. Every collaboration is scoped, documented and reviewed before it goes public.

We keep the operating system of the community visible: the ecosystem map, the event calendar, the partner record and the team roles are all managed from one place.`,
    },
    {
      sectionKey: "who-we-serve",
      heading: "Who we serve",
      body: `AlGloryThM is for people who want to move from consuming technology to creating it.

Students and early-career engineers find a place to practise without gatekeeping. Working engineers, designers and operators find peers across disciplines. Founders and researchers find collaborators who care about the craft.`,
    },
    {
      sectionKey: "philosophy",
      heading: "Community philosophy",
      body: `Learn in public. Share the work, including the parts that failed.

Craft over volume. One well-built session beats ten announcements.

Community is infrastructure. It needs maintenance, ownership and honest records.

No invented numbers. If we have not measured it, we do not claim it.`,
    },
  ],
  "partner-with-us": [
    {
      sectionKey: "hero",
      heading: "Partner with AlGloryThM",
      body: `Work with a cross-disciplinary technology community on events, knowledge and technical programs. Clear deliverables, documented outcomes, no invented metrics.`,
    },
    {
      sectionKey: "about",
      heading: "About AlGloryThM",
      body: `AlGloryThM is a technology community for builders across AI, agentic systems, cybersecurity, Web3, software, cloud, data and emerging technology.

We run community events, publish technical content and connect people who are actively building. Partnerships support that work directly: venue, production, access and the programs that keep the community running.`,
    },
    {
      sectionKey: "audience",
      heading: "Community and audience",
      body: `Our community spans students, practising engineers, designers, researchers, founders and operators. Events are designed for participation, not passive attendance, which means partners meet people who are actively working on problems in their domain.

Audience figures are reported from actual registration records only. We do not publish projected or estimated reach.`,
    },
    {
      sectionKey: "ecosystem",
      heading: "Technology ecosystem",
      body: `Partnerships can be aligned to a specific domain or run across the ecosystem. The eight tracks are maintained as a living map of what the community is working on.`,
    },
    {
      sectionKey: "why",
      heading: "Why partner with us",
      body: `You get a defined scope, a named contact and a public record of the collaboration.

We are deliberate about fit. If a partnership would not be useful to the community, we will say so before anyone signs anything.`,
    },
    {
      sectionKey: "opportunities",
      heading: "Partnership opportunities",
      body: `Event sponsorship, knowledge partnerships, technology partnerships, community collaboration and education programs. Each has its own deliverables and review process.`,
    },
    {
      sectionKey: "benefits",
      heading: "Sponsorship benefits",
      body: `Packages are structured from Bronze to Title Sponsor. Every deliverable listed in the table below is editable from the admin panel, so what you see is what the team has committed to.`,
    },
    {
      sectionKey: "visibility",
      heading: "Brand visibility",
      body: `Visibility is tied to specific assets: event pages, stage and backdrop, certificates, social posts and on-ground materials. We confirm placement before the event and report what was delivered afterwards.`,
    },
    {
      sectionKey: "event-sponsorship",
      heading: "Event sponsorship",
      body: `Sponsor a single event or a series. Event partnerships cover production, stage presence, booth space and community passes, scoped against the actual event plan.`,
    },
    {
      sectionKey: "knowledge",
      heading: "Knowledge partnerships",
      body: `Work with us on workshops, curriculum, technical writing or research sessions. Knowledge partnerships are judged on usefulness to participants, not on logo placement.`,
    },
    {
      sectionKey: "technology",
      heading: "Technology partnerships",
      body: `Provide tooling, infrastructure or platform access for community projects and events. We document how the technology was used and share the outcome with the community.`,
    },
    {
      sectionKey: "previous-partners",
      heading: "Previous partners",
      body: `Partner logos and case notes are published only after a collaboration is confirmed and approved. Nothing on this page is illustrative.`,
    },
  ],
} as const;

export const DEFAULT_SETTINGS = [
  { key: "site.tagline", value: "A technology community built on curiosity, craft and collaboration.", group: "general", type: "textarea" },
  { key: "site.description", value: "", group: "general", type: "textarea" },
  { key: "contact.email", value: "", group: "contact", type: "email" },
  { key: "contact.phone", value: "", group: "contact", type: "text" },
  { key: "contact.address", value: "", group: "contact", type: "textarea" },
  { key: "social.linkedin", value: "", group: "social", type: "url" },
  { key: "social.instagram", value: "", group: "social", type: "url" },
  { key: "social.x", value: "", group: "social", type: "url" },
  { key: "social.youtube", value: "", group: "social", type: "url" },
  { key: "social.discord", value: "", group: "social", type: "url" },
  { key: "announcement.bar", value: "", group: "general", type: "text" },
  { key: "seo.defaultTitle", value: "AlGloryThM — Technology community", group: "seo", type: "text" },
  { key: "seo.defaultDescription", value: "AlGloryThM is a technology community for builders across AI, cybersecurity, blockchain, software, cloud, data and emerging technology.", group: "seo", type: "textarea" },
  { key: "org.legalName", value: "AlGloryThM", group: "general", type: "text" },
  { key: "org.founded", value: "", group: "general", type: "text" },
  { key: "org.location", value: "", group: "general", type: "text" },
] as const;
