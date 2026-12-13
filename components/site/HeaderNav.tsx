"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = { id: string; label: string; href: string; isExternal: boolean };

export function HeaderNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary">
        {items.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.id}
              href={item.href}
              target={item.isExternal ? "_blank" : undefined}
              rel={item.isExternal ? "noreferrer noopener" : undefined}
              className={cn(
                "group relative px-3 py-2 font-mono text-[0.68rem] uppercase tracking-[0.08em] transition-colors",
                active ? "text-ink" : "text-ink/65 hover:text-ink",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "absolute inset-x-2 bottom-0 h-[2px] bg-violet transition-transform duration-200",
                  active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                )}
              />
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 border-2 border-ink bg-paper px-3 py-2 font-mono text-xs uppercase tracking-wider xl:hidden"
        aria-label="Open menu"
        aria-expanded={open}
      >
        <Menu className="h-4 w-4" />
        Menu
      </button>

      {open && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-ink text-paper xl:hidden">
          <div className="flex items-center justify-between border-b-2 border-paper/25 px-5 py-4">
            <span className="display text-2xl">AlGloryThM</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 border-2 border-paper px-3 py-2 font-mono text-xs uppercase"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" /> Close
            </button>
          </div>
          <div className="flex flex-1 flex-col justify-center gap-1 overflow-y-auto px-5 py-8">
            {items.map((item, index) => (
              <Link
                key={item.id}
                href={item.href}
                className="group flex items-baseline justify-between gap-4 border-b border-paper/20 py-3"
              >
                <span className="flex items-baseline gap-3">
                  <span className="font-mono text-[0.6rem] text-paper/40">0{index + 1}</span>
                  <span className="display-tight text-[clamp(1.6rem,7vw,2.6rem)] uppercase">{item.label}</span>
                </span>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-acid transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </Link>
            ))}
          </div>
          <div className="border-t-2 border-paper/25 px-5 py-4">
            <Link href="/partner-with-us" className="btn btn-acid w-full">
              Partner with us
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
