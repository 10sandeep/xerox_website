import Link from "next/link";
import { isValidElement } from "react";
import { FileText, ReceiptText, ShieldCheck } from "lucide-react";
import { Alert, Container } from "@/components/ui/misc";
import { siteConfig } from "@/lib/config/site";
import { cn } from "@/lib/utils";
import { RevealText } from "@/components/motion/reveal-text";

/** A block of section content: paragraph, bullet list, or a simple two-column table. */
export type LegalBlock =
  | string
  | React.ReactElement
  | { list: React.ReactNode[] }
  | { table: { head: [string, string]; rows: [React.ReactNode, React.ReactNode][] } };

export interface LegalSection {
  id: string;
  heading: string;
  body: LegalBlock[];
}

const policies = [
  { href: "/terms", label: "Terms & Conditions", Icon: FileText },
  { href: "/privacy", label: "Privacy Policy", Icon: ShieldCheck },
  { href: "/refund-policy", label: "Refund & Cancellation", Icon: ReceiptText },
] as const;

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === "string" || isValidElement(block))
    return <p className="mt-3 leading-relaxed text-muted-foreground">{block}</p>;
  if ("list" in block)
    return (
      <ul className="mt-3 grid list-disc gap-2 pl-5 leading-relaxed text-muted-foreground marker:text-text">
        {block.list.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    );
  return (
    <div className="mt-4 overflow-x-auto rounded-base border-2 border-border bg-bw shadow-shadow">
      <table className="w-full text-left text-sm">
        <thead className="border-b-2 border-border bg-main text-mtext">
          <tr>
            {block.table.head.map((h) => (
              <th key={h} className="px-4 py-2.5 font-heading">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.table.rows.map(([a, b], i) => (
            <tr key={i} className="border-b-2 border-border last:border-b-0">
              <td className="px-4 py-3 align-top font-heading">{a}</td>
              <td className="px-4 py-3 align-top text-muted-foreground">{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LegalPage({
  title,
  current,
  intro,
  sections,
}: {
  title: string;
  current: (typeof policies)[number]["href"];
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <div>
      <section className="border-b-2 border-border bg-main">
        <Container className="py-12 sm:py-16">
          <p data-reveal="pop" className="inline-block rounded-base border-2 border-border bg-bw px-2.5 py-0.5 text-sm font-heading">Legal</p>
          <h1 data-reveal="text" className="mt-4 text-4xl font-heading text-mtext sm:text-5xl">
            <RevealText text={title} />
          </h1>
          <p data-reveal className="mt-3 text-sm font-base text-mtext">
            Last updated: {siteConfig.legal.lastUpdated} · {siteConfig.legal.entityName}
          </p>
          <nav aria-label="Policies" className="mt-8 flex flex-wrap gap-3">
            {policies.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                data-reveal
                aria-current={href === current ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-2 rounded-base border-2 border-border px-3.5 py-2 text-sm font-heading",
                  href === current ? "bg-text text-bw" : "bg-bw text-text neo-press",
                )}
              >
                <Icon className="size-4" aria-hidden /> {label}
              </Link>
            ))}
          </nav>
        </Container>
      </section>

      <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-[240px_1fr] lg:gap-14">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav data-reveal="left" aria-label="On this page" className="rounded-base border-2 border-border bg-bw p-4 shadow-shadow">
            <p className="text-sm font-heading">On this page</p>
            <ol className="mt-3 grid gap-1.5 text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-muted-foreground hover:text-text hover:underline">
                    {i + 1}. {s.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <article className="max-w-3xl">
          <div data-reveal>
          <Alert variant="warning">
            This is template text for a pre-launch product. Replace the bracketed placeholders and have a qualified
            lawyer review it before going live.
          </Alert>
          </div>
          <p data-reveal className="mt-8 text-[17px] leading-relaxed">{intro}</p>
          <div className="mt-10 grid gap-12">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} data-reveal className="scroll-mt-24">
                <h2 className="text-2xl font-heading">
                  {i + 1}. {s.heading}
                </h2>
                {s.body.map((b, j) => (
                  <Block key={j} block={b} />
                ))}
              </section>
            ))}
          </div>
        </article>
      </Container>
    </div>
  );
}

export function LegalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="font-heading text-ink underline decoration-2 underline-offset-2">
      {children}
    </Link>
  );
}

/** Shared "contact & grievance" section used by all three policies (Consumer Protection (E-Commerce) Rules, 2020). */
export function grievanceSection(): LegalSection {
  const { legal, contact } = siteConfig;
  return {
    id: "grievance",
    heading: "Contact & grievance redressal",
    body: [
      `For questions about this policy, write to ${contact.email}. If you are not satisfied with the response, you may contact our Grievance Officer:`,
      {
        list: [
          `Name: ${legal.grievanceOfficer.name}`,
          `Email: ${legal.grievanceOfficer.email}`,
          `Phone: ${legal.grievanceOfficer.phone}`,
          `Address: ${legal.registeredAddress}`,
        ],
      },
      "We acknowledge complaints within 48 hours and aim to resolve them within one month of receipt.",
    ],
  };
}
