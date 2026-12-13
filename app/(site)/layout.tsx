import { SiteFooter, SiteHeader } from "@/components/site/Chrome";

// Every public page is database-driven; render per request so CMS edits are
// reflected immediately without relying on a redeploy.
export const dynamic = "force-dynamic";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
