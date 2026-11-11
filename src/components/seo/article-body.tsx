import Link from "next/link";
import { Fragment } from "react";
import { Lightbulb } from "lucide-react";
import type { Block } from "@/lib/seo/blog";

/** Inline markup: [text](/path), **bold**, `code`. Internal links use next/link. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) {
          const [, label, href] = link;
          return href.startsWith("/") ? (
            <Link key={i} href={href} className="font-medium text-ink underline underline-offset-2 hover:no-underline">
              {label}
            </Link>
          ) : (
            <a key={i} href={href} rel="noopener" className="font-medium text-ink underline underline-offset-2">
              {label}
            </a>
          );
        }
        if (part.startsWith("**")) return <strong key={i} className="font-heading">{part.slice(2, -2)}</strong>;
        if (part.startsWith("`"))
          return (
            <code key={i} className="rounded-[4px] border border-border bg-muted px-1.5 py-0.5 text-[0.9em]">
              {part.slice(1, -1)}
            </code>
          );
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="grid gap-5 text-[17px] leading-relaxed">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h2":
            return (
              <h2 key={i} className="mt-6 text-2xl sm:text-[1.7rem]">
                {b.text}
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} className="mt-2 text-xl">
                {b.text}
              </h3>
            );
          case "ul":
          case "ol": {
            const Tag = b.type;
            return (
              <Tag key={i} className={b.type === "ul" ? "grid list-disc gap-2 pl-6 marker:text-ink" : "grid list-decimal gap-2 pl-6 marker:font-heading"}>
                {b.items.map((it, j) => (
                  <li key={j}>
                    <Inline text={it} />
                  </li>
                ))}
              </Tag>
            );
          }
          case "tip":
            return (
              <aside key={i} className="flex gap-3 rounded-base border-2 border-border bg-primary-soft p-4 shadow-shadow">
                <Lightbulb className="mt-0.5 size-5 shrink-0 text-ink" aria-hidden />
                <p>
                  <strong className="font-heading">Tip: </strong>
                  <Inline text={b.text} />
                </p>
              </aside>
            );
          default:
            return (
              <p key={i} className="text-text/90">
                <Inline text={b.text} />
              </p>
            );
        }
      })}
    </div>
  );
}
