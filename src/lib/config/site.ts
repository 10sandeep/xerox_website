/** Central brand + contact config. Change the name here to rebrand. */
export const siteConfig = {
  name: "Printora",
  tagline: "Your Documents. Printed & Delivered.",
  description:
    "Upload documents and photos, choose your print preferences, and get high-quality prints delivered to your hostel, campus, or home.",
  contact: {
    // TODO: replace with real business contact details before launch
    email: "support@example.com",
    phone: "+91 00000 00000",
    address: "Placeholder address, Bengaluru, Karnataka",
    hours: "Mon–Sat, 8:00 AM – 10:00 PM",
  },
  /** Used by the legal pages. TODO: replace every placeholder before launch. */
  legal: {
    entityName: "[Registered Company Name] Private Limited",
    cin: "[CIN]",
    gstin: "[GSTIN]",
    registeredAddress: "[Registered office address], Bengaluru, Karnataka, India",
    jurisdiction: "Bengaluru, Karnataka",
    lastUpdated: "10 November 2026",
    grievanceOfficer: {
      name: "[Grievance Officer Name]",
      email: "grievance@example.com",
      phone: "+91 00000 00000",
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
