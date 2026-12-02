/** Central brand + contact config. Change the name here to rebrand. */
export const siteConfig = {
  name: "Printora",
  tagline: "Your Documents. Printed & Delivered.",
  description:
    "Upload documents and photos, choose your print preferences, and get high-quality prints delivered to your hostel, campus, or home.",
  contact: {
    email: "support@printora.in",
    phone: "+91 83389 13830",
    address: "Bhubaneswar, Odisha",
    hours: "Mon–Sat, 8:00 AM – 10:00 PM",
  },
  /** Used by the legal pages. */
  legal: {
    entityName: "Printora Services",
    cin: "[CIN]",
    gstin: "[GSTIN]",
    registeredAddress: "Bhubaneswar, Odisha, India",
    jurisdiction: "Bhubaneswar, Odisha",
    lastUpdated: "10 November 2026",
    grievanceOfficer: {
      name: "Printora Support",
      email: "grievance@printora.in",
      phone: "+91 83389 13830",
    },
    privacyEmail: "privacy@example.com",
  },
  social: {
    instagram: "#",
    linkedin: "#",
    x: "#",
  },
  nav: [
    { label: "Home", href: "/" },
    { label: "How It Works", href: "/#how-it-works" },
    { label: "Services", href: "/#services" },
    { label: "Pricing", href: "/#pricing" },
    { label: "Track Order", href: "/track" },
  ],
} as const;

/** Upload limits shared by client validation and (future) storage policies. */
export const uploadLimits = {
  maxDocumentBytes: 50 * 1024 * 1024, // 50 MB
  maxImageBytes: 20 * 1024 * 1024, // 20 MB
  maxFilesPerOrder: 10,
} as const;
