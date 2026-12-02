"use client";

import { useRouter } from "next/navigation";
import BeamWordmarkFooter, { type FooterColumn, type FooterSocial } from "@/components/ui/beam-wordmark-footer";
import { siteConfig } from "@/lib/config/site";

const { name, contact, social } = siteConfig;

const socials: FooterSocial[] = [
  { label: "Instagram", href: social.instagram, icon: "instagram" },
  { label: "LinkedIn", href: social.linkedin, icon: "linkedin" },
  { label: "X", href: social.x, icon: "x" },
];

// The component's grid is laid out for an intro column plus two link columns.
const columns: FooterColumn[] = [
  {
    title: "Printing services",
    links: [
      { label: "Online Document Printing", href: "/online-document-printing" },
      { label: "PDF Printing", href: "/pdf-printing" },
      { label: "Colour Printing", href: "/colour-printing" },
      { label: "Black & White Printing", href: "/black-and-white-printing" },
      { label: "Assignment Printing", href: "/assignment-printing" },
      { label: "Project Report Printing", href: "/project-report-printing" },
      { label: "Photo Printing", href: "/photo-printing" },
      { label: "Bulk Printing", href: "/bulk-printing" },
      { label: "Student Printing", href: "/student-printing" },
    ],
  },
  {
    title: "Help & legal",
    links: [
      { label: "Order Prints", href: "/order" },
      { label: "Track Order", href: "/track" },
      { label: "Pricing", href: "/#pricing" },
      { label: "Delivery Coverage", href: "/#coverage" },
      { label: "Printing Guides", href: "/blog" },
      { label: "FAQ", href: "/#faq" },
      { label: "Terms & Conditions", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Refund & Cancellation", href: "/refund-policy" },
      { label: "Partner & Admin Portal", href: "/admin" },
      { label: "Desktop App (Shop Owners)", href: "/atm" },
    ],
  },
];

export function Footer() {
  const router = useRouter();

  /**
   * The component renders plain <a> tags. A full page load would drop files the
   * customer has uploaded but not yet ordered (they live in memory), so internal
   * links are routed client-side. Modified clicks (new tab etc.) behave normally.
   */
  const onClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement).closest("a");
    const href = a?.getAttribute("href");
    if (!a || !href || !href.startsWith("/") || a.target === "_blank") return;
    e.preventDefault();
    router.push(href);
  };

  return (
    <div onClickCapture={onClickCapture} className="w-full border-t-2 border-border">
      <BeamWordmarkFooter
        brand={name}
        company={name}
        socials={socials}
        columns={columns}
        credits={[
          { lead: "Email ", label: contact.email, href: `mailto:${contact.email}` },
          { lead: "Call ", label: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}` },
          { lead: "Open ", label: contact.hours },
        ]}
        background="#04070f"
        accent="#88aaee"
        wordTop="#4d6fc4"
        wordFoot="#070b1c"
        fontSans="var(--font-dm-sans), ui-sans-serif, system-ui, sans-serif"
        wordWeight={700}
      />
    </div>
  );
}
