import Link from "next/link";

export function Pagination({
  basePath,
  page,
  pageCount,
  params = {},
}: {
  basePath: string;
  page: number;
  pageCount: number;
  params?: Record<string, string | undefined>;
}) {
  if (pageCount <= 1) return null;

  const href = (target: number) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value) search.set(key, value);
    }
    if (target > 1) search.set("page", String(target));
    const query = search.toString();
    return query ? `${basePath}?${query}` : basePath;
  };

  return (
    <nav className="mt-4 flex flex-wrap items-center justify-between gap-3" aria-label="Pagination">
      <p className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink/45">
        Page {page} of {pageCount}
      </p>
      <div className="flex items-center gap-2">
        {page > 1 ? (
          <Link href={href(page - 1)} className="btn btn-sm">
            Previous
          </Link>
        ) : (
          <span className="btn btn-sm pointer-events-none opacity-40">Previous</span>
        )}
        {page < pageCount ? (
          <Link href={href(page + 1)} className="btn btn-sm">
            Next
          </Link>
        ) : (
          <span className="btn btn-sm pointer-events-none opacity-40">Next</span>
        )}
      </div>
    </nav>
  );
}
