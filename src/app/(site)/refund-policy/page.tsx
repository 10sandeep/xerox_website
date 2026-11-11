import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { LegalLink, LegalPage, grievanceSection } from "@/components/layout/legal-page";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = pageMetadata({ title: "Refund & Cancellation Policy", description: "When you can cancel a Printora print order, how refunds work for printing errors or failed deliveries, and how long refunds take.", path: "/refund-policy" });

const { name, contact } = siteConfig;

export default function RefundPage() {
  return (
    <LegalPage
      title="Refund & Cancellation Policy"
      current="/refund-policy"
      intro={`Prints are made to order from your files, so once printing starts they can't be resold. This policy explains when you can cancel a ${name} order, when you are entitled to a reprint or refund, and how long refunds take.`}
      sections={[
        {
          id: "cancel",
          heading: "Cancelling an order",
          body: [
            "Whether you can cancel depends on the order's status, shown on the Track Order page:",
            {
              table: {
                head: ["Order status", "Cancellation"],
                rows: [
                  ["Order placed", "Free cancellation. Full refund, including delivery and platform fees."],
                  ["Accepted by printing partner", "Free cancellation only if printing hasn't started. Contact support quickly, as partners usually start within minutes."],
                  ["Printing in progress or later", "Cannot be cancelled. The prints are made specifically for you."],
                ],
              },
            },
            "To cancel, contact support with your order ID. If the final price confirmed by the partner is higher than your estimate, you may cancel free of charge before printing starts.",
          ],
        },
        {
          id: "our-cancellations",
          heading: "Cancellations by us",
          body: [
            "We may cancel an order if no printing partner is available, the address is outside our delivery zones, a file cannot be opened or printed, or the order breaches our Terms & Conditions. If we cancel for any reason other than a breach of the Terms, you receive a full refund.",
          ],
        },
        {
          id: "eligible",
          heading: "When you're entitled to a reprint or refund",
          body: [
            "If something goes wrong on our side, we will reprint the affected items free of charge or refund them, whichever you prefer:",
            {
              list: [
                "pages are missing, duplicated or printed out of order;",
                "the print options differ from your order (for example colour instead of black & white, wrong paper size, single instead of double-sided, missing binding);",
                "prints are smudged, faded, torn or damaged in delivery;",
                "the wrong order was delivered;",
                "the order was not delivered at all.",
              ],
            },
          ],
        },
        {
          id: "not-eligible",
          heading: "What isn't eligible",
          body: [
            {
              list: [
                "mistakes in your uploaded file, such as typos, formatting, margins or the wrong file or version;",
                "options you selected, such as the page range, number of copies or colour mode;",
                "minor layout differences when a Word or PowerPoint file is converted to PDF;",
                "slight colour differences between your screen and the print;",
                "failed delivery because the recipient was unavailable or unreachable, or the address was incorrect;",
                "orders cancelled by us for breaching the Terms & Conditions.",
              ],
            },
          ],
        },
        {
          id: "report",
          heading: "How to report a problem",
          body: [
            `Report within 24 hours of delivery by emailing ${contact.email} or calling ${contact.phone}. Include your order ID and clear photos of the affected pages or packaging. Please keep the prints until the issue is resolved.`,
            "We review reports within 48 hours. For an approved reprint, we deliver the replacement at no extra cost.",
          ],
        },
        {
          id: "refunds",
          heading: "Refund method & timelines",
          body: [
            {
              table: {
                head: ["Payment method", "How the refund is made"],
                rows: [
                  ["UPI, card or net banking", "To the original payment method within 5 to 7 business days of approval. Your bank may take a little longer to show it."],
                  ["Pay on delivery", "By UPI or bank transfer to an account you provide, within 5 to 7 business days of approval."],
                ],
              },
            },
            "If a payment was deducted but no order was created, it is usually reversed automatically by the payment gateway within 5 to 7 business days. If not, contact us with the transaction reference.",
          ],
        },
        {
          id: "fees",
          heading: "Delivery and platform fees",
          body: [
            "Delivery and platform fees are refunded in full when an order is cancelled before printing, cancelled by us, or not delivered. For partial issues, only the affected items are refunded.",
          ],
        },
        {
          id: "related",
          heading: "Related policies",
          body: [
            <>
              This policy forms part of our <LegalLink href="/terms">Terms & Conditions</LegalLink>. For how we handle
              your files and personal data, see our <LegalLink href="/privacy">Privacy Policy</LegalLink>.
            </>,
          ],
        },
        grievanceSection(),
      ]}
    />
  );
}
