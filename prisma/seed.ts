import { PrismaClient } from "@prisma/client";
import { PERMISSIONS, ROLE_DEFAULT_PERMISSIONS } from "../lib/permissions";
import { DEFAULT_SETTINGS, HOMEPAGE_SECTIONS, PAGE_SECTIONS } from "../lib/constants";

const db = new PrismaClient();

const DOMAINS = [
  {
    name: "Artificial Intelligence & Machine Learning",
    slug: "artificial-intelligence-machine-learning",
    icon: "BrainCircuit",
    accent: "violet",
    description:
      "Applied machine learning, model engineering, evaluation and responsible deployment. A home for people turning research into products.",
  },
  {
    name: "Agentic AI & Automation",
    slug: "agentic-ai-automation",
    icon: "Bot",
    accent: "acid",
    description:
      "Autonomous agents, tool use, workflow orchestration and the systems that let software act on its own with guardrails.",
  },
  {
    name: "Cybersecurity",
    slug: "cybersecurity",
    icon: "ShieldCheck",
    accent: "ember",
    description:
      "Offensive and defensive security, application security, threat modelling and the craft of building systems that hold up under pressure.",
  },
  {
    name: "Blockchain & Web3",
    slug: "blockchain-web3",
    icon: "Blocks",
    accent: "lilac",
    description:
      "Protocol design, smart contracts, decentralised applications and the economics of open networks.",
  },
  {
    name: "Software Development",
    slug: "software-development",
    icon: "Code2",
    accent: "sky",
    description:
      "Product engineering, system design, open source and the discipline of shipping reliable software with small teams.",
  },
  {
    name: "Cloud Computing & DevOps",
    slug: "cloud-computing-devops",
    icon: "Cloud",
    accent: "violet",
    description:
      "Infrastructure as code, observability, platform engineering and operating systems at production scale.",
  },
  {
    name: "Data Science & Analytics",
    slug: "data-science-analytics",
    icon: "BarChart3",
    accent: "acid",
    description:
      "Data engineering, analytics, experimentation and the storytelling that turns raw signals into decisions.",
  },
  {
    name: "Emerging Technologies",
    slug: "emerging-technologies",
    icon: "Sparkles",
    accent: "ember",
    description:
      "Quantum, spatial computing, robotics, hardware and the next platforms that are still being defined.",
  },
];

const TEAM_ROLES = [
  { name: "Founder", slug: "founder", description: "Sets direction and stewards the community.", order: 1 },
  { name: "Co-Founder", slug: "co-founder", description: "Shares leadership across programs and partnerships.", order: 2 },
  { name: "Community Manager", slug: "community-manager", description: "Owns member experience and community operations.", order: 3 },
  { name: "Delhi Chapter Lead", slug: "delhi-chapter-lead", description: "Leads the Delhi chapter and local programming.", order: 4 },
  { name: "Event Management Lead", slug: "event-management-lead", description: "Runs event planning, logistics and delivery.", order: 5 },
  { name: "Team Management Lead", slug: "team-management-lead", description: "Builds and supports the internal team.", order: 6 },
];

const PACKAGES = [
  {
    name: "Bronze",
    slug: "bronze",
    priceInPaise: 2500000,
    description: "Entry-level visibility for teams supporting the community.",
    benefits: JSON.stringify(["Logo on the event page", "Social media mention", "Two community passes"]),
    logoPlacements: "Event page and closing slide",
    speakingOpportunities: "—",
    socialMediaPromotion: "One announcement mention",
    boothOpportunities: "—",
    eventBranding: "Logo lockup",
    customDeliverables: "",
    order: 1,
  },
  {
    name: "Silver",
    slug: "silver",
    priceInPaise: 3500000,
    description: "Stronger presence across promotion and on-ground materials.",
    benefits: JSON.stringify(["Logo on event page and backdrop", "Social media feature", "Four community passes"]),
    logoPlacements: "Event page, backdrop, certificates",
    speakingOpportunities: "Panel participation (subject to curation)",
    socialMediaPromotion: "Two mention posts",
    boothOpportunities: "Shared table",
    eventBranding: "Logo lockup and verbal thank-you",
    customDeliverables: "",
    order: 2,
  },
  {
    name: "Gold",
    slug: "gold",
    priceInPaise: 4500000,
    description: "A partnership tier with room for a dedicated activation.",
    benefits: JSON.stringify(["Priority logo placement", "Dedicated social feature", "Six community passes", "Booth space"]),
    logoPlacements: "Stage, backdrop, event page, certificates",
    speakingOpportunities: "Fireside or panel slot (subject to curation)",
    socialMediaPromotion: "Dedicated feature post",
    boothOpportunities: "One booth",
    eventBranding: "Segment branding",
    customDeliverables: "",
    order: 3,
  },
  {
    name: "Platinum",
    slug: "platinum",
    priceInPaise: 5500000,
    description: "High-visibility partnership across the full event experience.",
    benefits: JSON.stringify(["Lead logo placement", "Dedicated social feature", "Ten community passes", "Premium booth", "Workshop slot"]),
    logoPlacements: "Lead placement across all event assets",
    speakingOpportunities: "Keynote or workshop (subject to curation)",
    socialMediaPromotion: "Feature post plus story series",
    boothOpportunities: "Premium booth",
    eventBranding: "Co-branded segment",
    customDeliverables: "",
    order: 4,
  },
  {
    name: "Title Sponsor",
    slug: "title-sponsor",
    priceInPaise: 7000000,
    description: "The headline partnership for a flagship AlGloryThM event.",
    benefits: JSON.stringify([
      "Title billing across the event",
      "Lead logo placement",
      "Dedicated social campaign",
      "Fifteen community passes",
      "Premium booth and stage presence",
    ]),
    logoPlacements: "Title lockup on every asset",
    speakingOpportunities: "Opening keynote",
    socialMediaPromotion: "Campaign-level promotion",
    boothOpportunities: "Premium booth plus activation area",
    eventBranding: "Presenting partner billing",
    customDeliverables: "",
    order: 5,
  },
];

const NAV = [
  { label: "Home", href: "/", location: "HEADER", order: 1 },
  { label: "About", href: "/about", location: "HEADER", order: 2 },
  { label: "Ecosystem", href: "/ecosystem", location: "HEADER", order: 3 },
  { label: "Events", href: "/events", location: "HEADER", order: 4 },
  { label: "Announcements", href: "/announcements", location: "HEADER", order: 5 },
  { label: "Partners", href: "/partners", location: "HEADER", order: 6 },
  { label: "Partner With Us", href: "/partner-with-us", location: "HEADER", order: 7 },
  { label: "Contact", href: "/contact", location: "HEADER", order: 8 },
  { label: "About", href: "/about", location: "FOOTER", group: "Explore", order: 1 },
  { label: "Ecosystem", href: "/ecosystem", location: "FOOTER", group: "Explore", order: 2 },
  { label: "Events", href: "/events", location: "FOOTER", group: "Explore", order: 3 },
  { label: "Announcements", href: "/announcements", location: "FOOTER", group: "Explore", order: 4 },
  { label: "Partners", href: "/partners", location: "FOOTER", group: "Community", order: 1 },
  { label: "Partner With Us", href: "/partner-with-us", location: "FOOTER", group: "Community", order: 2 },
  { label: "Contact", href: "/contact", location: "FOOTER", group: "Community", order: 3 },
  { label: "Privacy Policy", href: "/privacy", location: "FOOTER", group: "Legal", order: 1 },
  { label: "Terms and Conditions", href: "/terms", location: "FOOTER", group: "Legal", order: 2 },
];

const LEGAL_PLACEHOLDER = `Content for this page has not been approved yet.

This page is managed through the admin panel. Replace this placeholder with the organisation's reviewed legal text before launch. Do not treat this placeholder as legal advice.`;

async function main() {
  console.log("→ Seeding permissions");
  for (const permission of PERMISSIONS) {
    await db.permission.upsert({
      where: { key: permission.key },
      update: { label: permission.label, group: permission.group },
      create: permission,
    });
  }

  for (const [role, keys] of Object.entries(ROLE_DEFAULT_PERMISSIONS)) {
    const permissions = await db.permission.findMany({ where: { key: { in: [...keys] } } });
    await db.rolePermission.deleteMany({ where: { role: role as never } });
    await db.rolePermission.createMany({
      data: permissions.map((permission) => ({
        role: role as never,
        permissionId: permission.id,
      })),
    });
  }

  console.log("→ Seeding ecosystem domains");
  for (const [index, domain] of DOMAINS.entries()) {
    await db.ecosystemDomain.upsert({
      where: { slug: domain.slug },
      update: { name: domain.name, description: domain.description, icon: domain.icon, accent: domain.accent, order: index },
      create: { ...domain, order: index },
    });
  }

  console.log("→ Seeding team roles");
  for (const role of TEAM_ROLES) {
    await db.teamRole.upsert({
      where: { slug: role.slug },
      update: { name: role.name, description: role.description, order: role.order },
      create: role,
    });
  }

  console.log("→ Seeding sponsorship packages");
  for (const pkg of PACKAGES) {
    await db.sponsorshipPackage.upsert({
      where: { slug: pkg.slug },
      update: {
        name: pkg.name,
        priceInPaise: pkg.priceInPaise,
        description: pkg.description,
        benefits: pkg.benefits,
        logoPlacements: pkg.logoPlacements,
        speakingOpportunities: pkg.speakingOpportunities,
        socialMediaPromotion: pkg.socialMediaPromotion,
        boothOpportunities: pkg.boothOpportunities,
        eventBranding: pkg.eventBranding,
        customDeliverables: pkg.customDeliverables,
        order: pkg.order,
      },
      create: pkg,
    });
  }

  console.log("→ Seeding homepage structure");
  for (const [index, section] of HOMEPAGE_SECTIONS.entries()) {
    await db.homepageSection.upsert({
      where: { key: section.key },
      update: {},
      create: {
        key: section.key,
        heading: section.heading,
        order: index,
        isEnabled: true,
      },
    });
  }

  console.log("→ Seeding page structure");
  for (const [pageKey, sections] of Object.entries(PAGE_SECTIONS)) {
    for (const [index, section] of sections.entries()) {
      await db.pageSection.upsert({
        where: { pageKey_sectionKey: { pageKey, sectionKey: section.sectionKey } },
        update: {},
        create: {
          pageKey,
          sectionKey: section.sectionKey,
          heading: section.heading,
          body: section.body,
          order: index,
          isEnabled: true,
        },
      });
    }
  }

  console.log("→ Seeding navigation");
  for (const item of NAV) {
    const existing = await db.navigationItem.findFirst({
      where: { label: item.label, location: item.location, group: item.group ?? null },
    });
    if (existing) {
      await db.navigationItem.update({
        where: { id: existing.id },
        data: { href: item.href, order: item.order },
      });
    } else {
      await db.navigationItem.create({ data: item });
    }
  }

  console.log("→ Seeding settings");
  for (const setting of DEFAULT_SETTINGS) {
    await db.websiteSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log("→ Seeding legal page placeholders");
  for (const [slug, title] of [
    ["privacy", "Privacy Policy"],
    ["terms", "Terms and Conditions"],
  ] as const) {
    await db.page.upsert({
      where: { slug },
      update: {},
      create: { slug, title, body: LEGAL_PLACEHOLDER, status: "PUBLISHED" },
    });
  }

  // Optional controlled admin bootstrap. Intentionally not creating any admin
  // unless credentials are explicitly supplied.
  if (process.env.SUPER_ADMIN_EMAIL && process.env.SUPER_ADMIN_PASSWORD) {
    const { hashPassword, passwordProblem } = await import("../lib/auth/crypto");
    const problem = passwordProblem(process.env.SUPER_ADMIN_PASSWORD);
    if (problem) throw new Error(`SUPER_ADMIN_PASSWORD rejected: ${problem}`);
    const email = process.env.SUPER_ADMIN_EMAIL.trim().toLowerCase();
    await db.user.upsert({
      where: { email },
      update: { role: "SUPER_ADMIN", isActive: true },
      create: {
        email,
        name: process.env.SUPER_ADMIN_NAME || "Super Admin",
        role: "SUPER_ADMIN",
        passwordHash: hashPassword(process.env.SUPER_ADMIN_PASSWORD),
      },
    });
    console.log(`→ Super admin ready: ${email}`);
  }

  console.log("✓ Seed complete");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
