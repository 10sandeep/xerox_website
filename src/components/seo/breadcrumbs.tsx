import Link from "next/link";
import { ChevronRight } from "lucide-react";

/** Visible breadcrumb trail. Pair with breadcrumbSchema() for the JSON-LD version. */
export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <li key={it.path} className="flex items-center gap-1.5">
              {last ? (
                <span aria-current="page" className="font-medium text-text">
                  {it.name}
                </span>
              ) : (
                <>
                  <Link href={it.path} className="hover:text-text hover:underline">
                    {it.name}
                  </Link>
                  <ChevronRight className="size-3.5" aria-hidden />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
