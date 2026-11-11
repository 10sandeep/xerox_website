import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { LegalLink, LegalPage, grievanceSection } from "@/components/layout/legal-page";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = pageMetadata({ title: "Privacy Policy", description: "How Printora collects, uses, stores and deletes your personal data and uploaded documents, and the rights you have over them.", path: "/privacy" });

const { name, legal } = siteConfig;

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      current="/privacy"
      intro={`This Privacy Policy explains how ${legal.entityName} ("${name}", "we") collects, uses, shares and protects your personal data when you use our website and services. We process personal data in accordance with the Digital Personal Data Protection Act, 2023, the Information Technology Act, 2000 and the rules made under them. For this processing, we act as the Data Fiduciary.`}
      sections={[
        {
          id: "collect",
          heading: "Data we collect",
          body: [
            {
              table: {
                head: ["Category", "Examples & when we collect it"],
                rows: [
                  ["Account & contact", "Name, mobile number, email address, college (optional), when you sign up, log in or enter delivery details."],
                  ["Delivery", "Delivery address, landmark, PIN code, instructions, and the map location you pin or search for."],
                  ["Precise location", "Your device location, only when you tap \"Use my location\" and allow it in your browser."],
                  ["Uploaded files", "Documents and photos you upload for printing, plus file name, size and page count."],
                  ["Order & payment", "Print options, order history, amounts, payment method and status. Card and UPI details are handled by the payment gateway; we receive only a transaction reference."],
                  ["Device & usage", "IP address, browser type, pages visited and error logs, used to keep the service secure and working."],
                ],
              },
            },
          ],
        },
        {
          id: "use",
          heading: "How we use your data",
          body: [
            {
              list: [
                "to print and deliver your orders, and to show you price estimates;",
                "to verify your identity with OTPs and keep your account secure;",
                "to send order updates by SMS, email or push notification;",
                "to process payments and refunds and prevent fraud;",
                "to provide customer support and resolve complaints;",
                "to meet legal, tax and accounting obligations;",
                "to improve the service using aggregated, de-identified statistics.",
              ],
            },
            "We do not sell your personal data, and we never use the content of your uploaded files for advertising or for training models.",
          ],
        },
        {
          id: "basis",
          heading: "Consent & legal basis",
          body: [
            "We process your data on the basis of the consent you give when you place an order or create an account, and for legitimate uses permitted by law, such as complying with tax rules or responding to a lawful request.",
            "You may withdraw consent at any time by contacting us. Withdrawal does not affect processing already carried out, and we may be unable to complete orders that are in progress.",
          ],
        },
        {
          id: "files",
          heading: "Your uploaded files",
          body: [
            {
              list: [
                "Files are transferred over encrypted connections (HTTPS) and stored in private storage.",
                "Only the printing partner assigned to your order can access your files, and only to print that order.",
                "Partners are contractually required not to copy, retain or share your files.",
                "Files are automatically deleted within 24 hours after your order is delivered or cancelled. Order details (not the files) are kept as described under Retention.",
              ],
            },
          ],
        },
        {
          id: "sharing",
          heading: "Who we share data with",
          body: [
            "We share only the minimum data needed for each purpose:",
            {
              table: {
                head: ["Recipient", "What and why"],
                rows: [
                  ["Printing partners", "Your files, print options and order ID, to print the order."],
                  ["Delivery partners", "Recipient name, phone number, address and pinned location, to deliver the order."],
                  ["Payment gateway (Razorpay or Cashfree)", "Amount and order reference, to process payments and refunds."],
                  ["Cloud and service providers", "Hosting, database and file storage (Supabase), maps (Google Maps / OpenStreetMap), and notifications (Firebase), acting on our instructions."],
                  ["Authorities", "Where required by law, court order or to prevent fraud or harm."],
                ],
              },
            },
            "Some providers may process data outside India, subject to safeguards and any restrictions notified under Indian law.",
          ],
        },
        {
          id: "retention",
          heading: "Retention",
          body: [
            {
              list: [
                "Uploaded files: deleted within 24 hours after delivery or cancellation.",
                "Account data: kept while your account is active, and deleted within 30 days of an account deletion request.",
                "Order and payment records: kept for up to 8 years, as required by tax and accounting laws.",
                "Security logs: kept for up to 180 days.",
              ],
            },
          ],
        },
        {
          id: "storage",
          heading: "Cookies & local storage",
          body: [
            "We use essential cookies and browser storage to keep you signed in, remember your current order and keep the site secure. We do not use third-party advertising cookies. Clearing your browser data removes this information from your device.",
          ],
        },
        {
          id: "security",
          heading: "Security",
          body: [
            "We use encryption in transit, access controls based on roles, private file storage and regular reviews of our partners. No system is completely secure. If a personal data breach occurs, we will notify affected users and the Data Protection Board of India as required by law.",
          ],
        },
        {
          id: "rights",
          heading: "Your rights",
          body: [
            "Under the Digital Personal Data Protection Act, 2023, you have the right to:",
            {
              list: [
                "get a summary of the personal data we hold about you and how it is processed;",
                "have inaccurate or incomplete data corrected or updated;",
                "have your data erased when it is no longer needed, unless we must keep it by law;",
                "withdraw consent;",
                "nominate another person to exercise your rights in case of death or incapacity;",
                "seek redress of grievances, first with us and then with the Data Protection Board of India.",
              ],
            },
            `To exercise these rights, email ${legal.privacyEmail} from your registered email address or contact the Grievance Officer below. We will respond within 30 days.`,
          ],
        },
        {
          id: "children",
          heading: "Children",
          body: [
            "The service is meant for users aged 18 and above. We do not knowingly process the personal data of children without verifiable consent from a parent or guardian. If you believe a child has used the service without such consent, contact us and we will delete the data.",
          ],
        },
        {
          id: "changes",
          heading: "Changes to this policy",
          body: [
            <>
              We may update this policy from time to time. We will notify you of material changes on the website or by
              email or SMS. Please also read our <LegalLink href="/terms">Terms & Conditions</LegalLink>.
            </>,
          ],
        },
        grievanceSection(),
      ]}
    />
  );
}
