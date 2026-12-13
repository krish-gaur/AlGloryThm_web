import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin, Video } from "lucide-react";
import type { Announcement, EcosystemDomain, Partner, TeamMember, TeamRole } from "@prisma/client";
import { ANNOUNCEMENT_CATEGORY_LABELS, EVENT_MODE_LABELS } from "@/lib/constants";
import { cn, eventTemporalStatus, formatDate, formatTime, initials } from "@/lib/utils";
import type { PublicEvent } from "@/lib/queries";
import { IndexTag } from "@/components/site/Bits";
import { DomainIcon } from "@/components/site/DomainIcon";

const ACCENT_BG: Record<string, string> = {
  violet: "bg-violet",
  acid: "bg-acid",
  ember: "bg-ember",
  lilac: "bg-lilac",
  sky: "bg-sky",
};

export function EventCard({ event, index = 0 }: { event: PublicEvent; index?: number }) {
  const temporal = eventTemporalStatus(event.startsAt, event.endsAt);
  const accent = event.domains[0]?.domain.accent ?? "violet";
  return (
    <article className="group relative flex h-full flex-col border-2 border-ink bg-paper shadow-[6px_6px_0_0_#171021] transition-transform duration-200 hover:-translate-y-1.5 hover:shadow-[9px_9px_0_0_#171021]">
      <Link href={`/events/${event.slug}`} className="relative block aspect-[16/10] overflow-hidden border-b-2 border-ink">
        {event.bannerUrl ? (
          <Image
            src={event.bannerUrl}
            alt={event.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className={cn("relative flex h-full w-full items-end p-5", ACCENT_BG[accent] ?? "bg-lilac")}>
            <div className="dot-grid absolute inset-0 opacity-40" aria-hidden="true" />
            <span className="display relative text-[clamp(2rem,4vw,3.2rem)] leading-none text-ink/80">
              {event.title.split(" ").slice(0, 3).join(" ")}
            </span>
          </div>
        )}
        <div className="absolute left-3 top-3 flex gap-2">
          <IndexTag tone="ink">{temporal}</IndexTag>
          {event.isFeatured && <IndexTag tone="acid">Featured</IndexTag>}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.1em] text-ink/55">
          <CalendarDays className="h-3.5 w-3.5" />
          {formatDate(event.startsAt)} · {formatTime(event.startsAt)}
        </div>
        <h3 className="display-tight mt-3 text-[1.35rem] leading-tight">
          <Link href={`/events/${event.slug}`} className="hover:text-violet">
            {event.title}
          </Link>
        </h3>
        {event.tagline && <p className="mt-2 line-clamp-2 text-sm text-ink/65">{event.tagline}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink/20 pt-4 text-[0.7rem]">
          <span className="flex items-center gap-1.5 font-mono uppercase tracking-wider text-ink/60">
            {event.mode === "ONLINE" ? <Video className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
            {EVENT_MODE_LABELS[event.mode]}
          </span>
          <span className="font-mono uppercase tracking-wider text-ink/40">#{String(index + 1).padStart(2, "0")}</span>
        </div>
      </div>
    </article>
  );
}

export function EventRow({ event, index }: { event: PublicEvent; index: number }) {
  const temporal = eventTemporalStatus(event.startsAt, event.endsAt);
  return (
    <Link
      href={`/events/${event.slug}`}
      className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-ink/25 py-5 transition-colors hover:bg-paper/60 md:gap-8"
    >
      <span className="font-mono text-[0.65rem] text-ink/40">{String(index + 1).padStart(2, "0")}</span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mono-label text-[0.58rem] text-violet">{temporal}</span>
          <span className="h-1 w-1 bg-ink/40" />
          <span className="mono-label text-[0.58rem] text-ink/50">{formatDate(event.startsAt)}</span>
          {event.registrationStatus === "OPEN" && temporal !== "PAST" && (
            <span className="border border-ink bg-acid px-1.5 py-0.5 font-mono text-[0.52rem] uppercase tracking-wider">
              Registering
            </span>
          )}
        </div>
        <h3 className="display-tight mt-1.5 truncate text-[clamp(1.15rem,2.4vw,1.9rem)] uppercase transition-transform duration-200 group-hover:translate-x-1">
          {event.title}
        </h3>
        <p className="mt-1 font-mono text-[0.62rem] uppercase tracking-wider text-ink/45">
          {event.venue || event.location || EVENT_MODE_LABELS[event.mode]}
        </p>
      </div>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-ink transition-colors group-hover:bg-acid">
        <ArrowUpRight className="h-4 w-4" />
      </span>
    </Link>
  );
}

export function AnnouncementCard({
  announcement,
  featured = false,
}: {
  announcement: Announcement;
  featured?: boolean;
}) {
  const href = announcement.externalUrl || `/announcements/${announcement.slug}`;
  const external = Boolean(announcement.externalUrl);
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col border-2 border-ink bg-paper p-5 transition-transform duration-200 hover:-translate-y-1",
        featured && "md:p-7",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <IndexTag tone={announcement.isFeatured ? "acid" : "paper"}>
          {ANNOUNCEMENT_CATEGORY_LABELS[announcement.category]}
        </IndexTag>
        <span className="font-mono text-[0.6rem] uppercase tracking-wider text-ink/40">
          {formatDate(announcement.publishedAt ?? announcement.createdAt)}
        </span>
      </div>
      {featured && announcement.coverImageUrl && (
        <div className="relative mt-4 aspect-[16/8] overflow-hidden border-2 border-ink">
          <Image src={announcement.coverImageUrl} alt={announcement.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
        </div>
      )}
      <h3 className={cn("display-tight mt-4 text-balance", featured ? "text-[clamp(1.6rem,3.4vw,2.6rem)]" : "text-[1.2rem] leading-tight")}>
        <Link href={href} target={external ? "_blank" : undefined} rel={external ? "noreferrer noopener" : undefined}>
          {announcement.title}
        </Link>
      </h3>
      <p className={cn("mt-2 text-ink/65", featured ? "line-clamp-4 text-[0.98rem]" : "line-clamp-3 text-sm")}>
        {announcement.description}
      </p>
      <div className="mt-auto flex items-center gap-2 pt-5 font-mono text-[0.62rem] uppercase tracking-[0.1em] text-ink/55">
        Read {external ? "external" : "story"} <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>
    </article>
  );
}

export function DomainCard({ domain, index }: { domain: EcosystemDomain; index: number }) {
  return (
    <Link
      href={`/ecosystem#${domain.slug}`}
      className="group relative flex min-h-[220px] flex-col justify-between overflow-hidden border-2 border-ink bg-paper p-5 transition-colors hover:bg-ink hover:text-paper"
    >
      <div className="flex items-start justify-between">
        <span className={cn("flex h-10 w-10 items-center justify-center border-2 border-ink text-ink", ACCENT_BG[domain.accent] ?? "bg-lilac")}>
          <DomainIcon name={domain.icon} className="h-5 w-5" />
        </span>
        <span className="font-mono text-[0.6rem] text-ink/40 group-hover:text-paper/40">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <div>
        <h3 className="display-tight mt-5 text-[1.25rem] uppercase leading-[1.05]">{domain.name}</h3>
        <p className="mt-2 line-clamp-2 text-[0.8rem] leading-relaxed text-ink/60 group-hover:text-paper/60">
          {domain.description}
        </p>
      </div>
      <span className="mono-label mt-4 flex items-center gap-1.5 text-[0.55rem] opacity-0 transition-opacity group-hover:opacity-100">
        Explore <ArrowUpRight className="h-3 w-3" />
      </span>
    </Link>
  );
}

export function TeamCard({ member }: { member: TeamMember & { role: TeamRole } }) {
  return (
    <article className="group flex flex-col border-2 border-ink bg-paper">
      <div className="relative aspect-[4/5] overflow-hidden border-b-2 border-ink bg-lilac">
        {member.photoUrl ? (
          <Image
            src={member.photoUrl}
            alt={member.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover grayscale transition-all duration-500 group-hover:grayscale-0"
          />
        ) : (
          <div className="dot-grid flex h-full items-center justify-center">
            <span className="display text-5xl text-ink/30">{initials(member.name)}</span>
          </div>
        )}
        {member.isFeatured && (
          <span className="absolute right-2 top-2 border border-ink bg-acid px-1.5 py-0.5 font-mono text-[0.5rem] uppercase tracking-wider">
            Featured
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <span className="mono-label text-[0.55rem] text-violet">{member.role.name}</span>
        <h3 className="display-tight mt-1.5 text-xl">{member.name}</h3>
        <p className="mt-1 text-[0.8rem] text-ink/60">{member.designation}</p>
        {member.linkedinUrl && (
          <a
            href={member.linkedinUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-3 inline-flex items-center gap-1 font-mono text-[0.6rem] uppercase tracking-wider text-ink/60 hover:text-violet"
          >
            LinkedIn <ArrowUpRight className="h-3 w-3" />
          </a>
        )}
      </div>
    </article>
  );
}

export function PartnerMark({ partner }: { partner: Partner }) {
  return (
    <a
      href={partner.websiteUrl || undefined}
      target={partner.websiteUrl ? "_blank" : undefined}
      rel={partner.websiteUrl ? "noreferrer noopener" : undefined}
      title={partner.description || partner.name}
      className="group flex h-24 items-center justify-center border-2 border-ink bg-paper px-5 transition-colors hover:bg-acid/20"
    >
      {partner.logoUrl ? (
        <div className="relative h-12 w-full">
          <Image src={partner.logoUrl} alt={partner.name} fill sizes="200px" className="object-contain" />
        </div>
      ) : (
        <span className="display-tight text-center text-lg uppercase leading-tight text-ink/70">{partner.name}</span>
      )}
    </a>
  );
}
