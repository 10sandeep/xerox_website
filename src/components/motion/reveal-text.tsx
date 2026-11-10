import { cn } from "@/lib/utils";

/**
 * Splits text into words that rise out of a mask when the closest
 * `[data-reveal="text"]` ancestor is revealed, like the footer wordmark.
 * Works in server components. `offset` continues the word count across
 * several RevealText blocks inside one heading.
 */
export function RevealText({ text, className, offset = 0 }: { text: string; className?: string; offset?: number }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span className={className}>
      {words.map((w, i) => (
        <span key={i}>
          <span className="rv-w">
            <span className="rv-wi" style={{ "--i": i + offset } as React.CSSProperties}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

/** A heading whose words rise in. */
export function RevealHeading({
  as: Tag = "h2",
  text,
  className,
}: {
  as?: "h1" | "h2" | "h3";
  text: string;
  className?: string;
}) {
  return (
    <Tag data-reveal="text" className={cn(className)}>
      <RevealText text={text} />
    </Tag>
  );
}
