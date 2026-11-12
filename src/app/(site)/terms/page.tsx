import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { LegalLink, LegalPage, grievanceSection } from "@/components/layout/legal-page";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = pageMetadata({ title: "Terms & Conditions", description: "The terms for using Printora to upload documents, place print orders and receive deliveries, including payments, cancellations and liability.", path: "/terms" });

const { name, legal } = siteConfig;

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      current="/terms"
      intro={`These Terms & Conditions ("Terms") govern your use of the ${name} website and services, operated by ${legal.entityName} ("${name}", "we", "us"). By creating an account, uploading a file or placing an order, you agree to these Terms. If you do not agree, please do not use the service.`}
      sections={[
        {
          id: "service",
          heading: "About the service",
          body: [
            `${name} is an on-demand platform that lets you upload documents and photos, choose printing preferences, and have the prints delivered. We accept your order and route it to an independent printing partner near your delivery location, then arrange delivery through our own riders or third-party delivery partners.`,
            "Printing partners are independent businesses. We select and review them, and we remain your point of contact for every order.",
          ],
        },
        {
          id: "eligibility",
          heading: "Eligibility & accounts",
          body: [
            {
              list: [
                "You must be at least 18 years old, or use the service with the consent and supervision of a parent or legal guardian.",
                "You may place orders as a guest or with an account. If you create an account, keep your email and password confidential. You are responsible for activity under your account.",
                "Information you provide (name, mobile number, address) must be accurate so we can deliver your order.",
                "We may suspend or close accounts that breach these Terms or are used fraudulently.",
              ],
            },
          ],
        },
        {
          id: "content",
          heading: "Your files & acceptable use",
          body: [
            "You keep ownership of everything you upload. You grant us and the assigned printing partner a limited licence to store, process, convert and print your files solely to fulfil your order.",
            "You confirm you have the right to reproduce every file you upload. You must not upload or order prints of:",
            {
              list: [
                "material that infringes copyright, trademarks or other rights, including bulk copies of copyrighted books beyond what the law permits;",
                "forged, altered or counterfeit documents, including currency, identity cards, certificates, mark sheets, stamp papers or government documents;",
                "leaked examination papers or material obtained unlawfully;",
                "obscene, defamatory, hateful or otherwise unlawful content, or content that exploits minors.",
              ],
            },
            "We or our partners may refuse, cancel or stop any order that appears to breach this section or applicable law, and may report unlawful content to the authorities. Refunds for such orders are at our discretion.",
          ],
        },
        {
          id: "orders",
          heading: "Orders & print quality",
          body: [
            "An order is placed when you receive an order ID. It is accepted when a printing partner confirms it. We may decline an order if no partner is available, the location is outside our delivery zones, or the files cannot be printed.",
            "We print files as uploaded. We are not responsible for content, spelling, formatting, margins or layout issues in your file. Word and PowerPoint files are converted to PDF before printing, and their layout may differ slightly from your device. Upload a PDF for the most accurate result.",
            "Colours may vary slightly between screens and print. Page counts for Word and PowerPoint files entered by you are confirmed after conversion. If the actual count differs, we will tell you the revised price before printing.",
          ],
        },
        {
          id: "pricing",
          heading: "Pricing, taxes & payment",
          body: [
            "Prices shown while you configure an order are estimates based on your selections and the sample rate card. Final pricing depends on the selected printing partner and is shown to you before you confirm the order. If the final price is higher than the estimate, you can cancel at no charge.",
            "Prices include applicable taxes (GST) unless stated otherwise. A delivery fee based on distance and a small platform fee are shown separately.",
            "Online payments (UPI, cards, net banking) are processed by our payment gateway partner. We do not store your card details. For Pay on Delivery orders, payment is due at handover by UPI or cash.",
            "Repeated refusal to accept or pay for Pay on Delivery orders may lead to that option being disabled for your account.",
          ],
        },
        {
          id: "delivery",
          heading: "Delivery",
          body: [
            "We deliver only within our current service zones. Delivery times shown are estimates and may be affected by order size, partner workload, weather, campus access rules and other factors outside our control.",
            "Please make sure someone is available at the address and the phone number is reachable. If delivery fails because the recipient is unavailable or unreachable after reasonable attempts, the order may be returned and delivery charges are not refundable. You may arrange a re-delivery for an additional fee.",
            "Risk in the prints passes to you on delivery.",
          ],
        },
        {
          id: "cancellation",
          heading: "Cancellations & refunds",
          body: [
            <>
              Cancellations and refunds are governed by our <LegalLink href="/refund-policy">Refund & Cancellation Policy</LegalLink>, which
              forms part of these Terms.
            </>,
          ],
        },
        {
          id: "privacy",
          heading: "Privacy",
          body: [
            <>
              We process your personal data and uploaded files as described in our <LegalLink href="/privacy">Privacy Policy</LegalLink>,
              which forms part of these Terms.
            </>,
          ],
        },
        {
          id: "ip",
          heading: "Our intellectual property",
          body: [
            `The ${name} name, logo, website design and software belong to us or our licensors. You may not copy, scrape, reverse-engineer or misuse the platform, or use automated means to place orders, without our written permission.`,
          ],
        },
        {
          id: "liability",
          heading: "Limitation of liability",
          body: [
            "The service is provided on an \"as is\" and \"as available\" basis. To the maximum extent permitted by law:",
            {
              list: [
                "our total liability for any claim relating to an order is limited to the amount you paid for that order;",
                "we are not liable for indirect or consequential losses, such as missed deadlines, lost marks or lost opportunities, arising from delays or errors;",
                "we are not liable for delays or failures caused by events beyond our reasonable control (force majeure), including network outages, strikes, natural events or government restrictions.",
              ],
            },
            "Nothing in these Terms limits any rights you have as a consumer that cannot be excluded under Indian law.",
          ],
        },
        {
          id: "indemnity",
          heading: "Indemnity",
          body: [
            "You agree to indemnify us and our printing partners against claims, losses and costs arising from the files you upload or your breach of these Terms, including claims of copyright infringement.",
          ],
        },
        {
          id: "changes",
          heading: "Changes to these Terms",
          body: [
            "We may update these Terms from time to time. The version in force when you place an order applies to that order. We will notify you of material changes through the website or by email or SMS.",
          ],
        },
        {
          id: "law",
          heading: "Governing law & disputes",
          body: [
            `These Terms are governed by the laws of India. Subject to your rights under consumer protection law, the courts at ${legal.jurisdiction} have exclusive jurisdiction. We encourage you to contact us first so we can try to resolve any issue informally.`,
          ],
        },
        grievanceSection(),
      ]}
    />
  );
}
