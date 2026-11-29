// PLACEHOLDER: update all placeholder values before launch.

export const desktopRelease = {
  version: "1.0.0", // PLACEHOLDER
  releaseDate: "2026-01-01", // PLACEHOLDER: set real release date
  fileName: "PrintxpressSolutionATM-Setup.exe",
  fileSizeMB: 0, // PLACEHOLDER: set real file size
  sha256: "0000000000000000000000000000000000000000000000000000000000000000", // PLACEHOLDER: real SHA-256
  downloadUrl: "#", // PLACEHOLDER: replace with real Windows download URL
  publisherName: "Printxpress Solutions", // PLACEHOLDER: legal publisher name as it appears in Windows SmartScreen
  minOS: "Windows 10 (64-bit)",
};

export const planSpeeds = [
  { plan: "Starter", label: "Starter", delay: "~30 seconds", badge: "Free" },
  { plan: "Growth", label: "Growth", delay: "~12 seconds", badge: "Popular" },
  { plan: "Pro", label: "Pro", delay: "~6 seconds", badge: "Best" },
];

export interface PlanFeature {
  text: string;
  muted?: boolean;
}

export interface Plan {
  id: string;
  name: string;
  badge?: string;
  badgeVariant?: "default" | "success" | "warning" | "muted" | "destructive" | "outline";
  price: string;
  priceNote: string;
  priceSubNote?: string;
  highlight?: boolean;
  offerBanner?: string;
  cta: string;
  ctaNote?: string;
  features: PlanFeature[];
  needsNote?: string;
}

export const atmPlans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    badge: "Free",
    badgeVariant: "muted",
    price: "₹0",
    priceNote: "1st year free",
    priceSubNote: "₹99/yr after",
    offerBanner: "🎁 Join by 31 Dec 2026 — first year free",
    cta: "Get Started Free",
    features: [
      { text: "300 Walk-In Orders / month (up to 15/day)" },
      { text: "Unlimited pages per order" },
      { text: "A4 B&W & Colour, single or two-sided" },
      { text: "PDF up to 50 MB + Photos (JPG, PNG, WEBP)" },
      { text: "Windows Desktop Spooler · Auto-Print (30s polling)" },
      { text: "Up to 2 Printers (USB / LAN / Wi-Fi)" },
      { text: "Counter Cash & Direct UPI (0% PG fee)" },
      { text: "Universal Counter QR Standee + Auto Document Purge" },
      { text: "1-Click iOS & Android App" },
      { text: "A4 Photo Collage & ID Card Copy" },
      { text: "A3 / Legal, Passport studio, Word / PPT / Excel", muted: true },
    ],
    needsNote: "Need A3, Passport studio, Word/PPT/Excel or different settings per file? Upgrade to Growth.",
  },
  {
    id: "growth",
    name: "Growth Print Station",
    badge: "Popular",
    badgeVariant: "default",
    price: "₹499",
    priceNote: "per year",
    priceSubNote: "Just ₹42/mo · +18% GST · 100% ITC",
    highlight: true,
    offerBanner: "WEEK-1 OFFER: ₹1,200/yr",
    cta: "Start Growth",
    features: [
      { text: "1,500 Print Orders / month (+50 grace to 1,550)" },
      { text: "Unlimited pages per order" },
      { text: "Up to 5 Printers · 12s Queue Polling" },
      { text: "All 4 Studios: Photo, Passport (8/strip), Spiral & Collage" },
      { text: "Word, PPT & Excel Auto-Convert · 100 MB PDF limit" },
      { text: "14 Add-Ons, Custom Products & File-Level Split" },
      { text: "Accept from Your Phone (tap Accept after cash)" },
      { text: "1-Click iOS & Android App (Your Shop as Default Page)" },
      { text: "Custom Convenience Fee + Instant GST Invoice PDF" },
    ],
  },
  {
    id: "pro",
    name: "Pro Unlimited",
    badge: "Best",
    badgeVariant: "success",
    price: "₹1,499",
    priceNote: "per year",
    priceSubNote: "First 7 days: ₹1,200/yr · +18% GST",
    cta: "Start Pro",
    features: [
      { text: "Unlimited Monthly Orders & Unlimited Printers" },
      { text: "Unlimited pages per order" },
      { text: "Headless Auto-Print Daemon (6s near-realtime sync)" },
      { text: "Tray Divider Slips (Blank Sheet & Customer Token)" },
      { text: "Counter Tablet Customer Mode PIN Lock" },
      { text: "Split B&W Laser + Colour Station QRs · 250 MB PDF" },
      { text: "Branded 1-Click iOS & Android PWA" },
      { text: "Everything in Growth + Priority Support" },
      { text: "B2B GST Invoice" },
    ],
  },
  {
    id: "lifetime",
    name: "Founding Lifetime",
    badge: "1,000 seats only",
    badgeVariant: "warning",
    price: "₹1,999",
    priceNote: "one time",
    priceSubNote: "+18% GST (₹359.82) · Total ₹2,358.82",
    offerBanner: "Pay once. Use Pro forever.",
    cta: "Call to Get Lifetime",
    ctaNote: "Pay by UPI directly to Printxpress Solution · One shop · Non-transferable",
    features: [
      { text: "Every paid Pro feature, forever" },
      { text: "Unlimited printers, Auto-Print, Studios, add-ons" },
      { text: "Word / PPT / Excel + All Desktop Tools" },
      { text: "New Print ATM features free for 12 months, then kept free" },
      { text: "Future paid features at least 25% off" },
      { text: "Fair use: 4,000 orders / month" },
    ],
  },
];

export interface Feature {
  title: string;
  description: string;
}

export const desktopFeatures: Feature[] = [
  {
    title: "Auto-routing to the right printer",
    description: "Set rules once: B&W goes to your laser, colour to your ink tank. The app routes every job silently.",
  },
  {
    title: "Live queue with retry and pause",
    description: "Watch incoming jobs in real time. Pause the queue while reloading paper; retry a failed job with one tap.",
  },
  {
    title: "Works through internet cuts",
    description: "Jobs received before the cut stay in the offline queue. Printing resumes automatically when the connection is back.",
  },
  {
    title: "Never prints the same order twice",
    description: "Every order is tracked by a unique ID. Even if the app restarts, duplicate printing is blocked.",
  },
  {
    title: "Files deleted right after printing",
    description: "The customer's file is removed from your PC as soon as the job finishes. Nothing is left behind.",
  },
  {
    title: "Starts with Windows, runs in the tray",
    description: "The app launches automatically when you switch on the PC and sits quietly in the system tray.",
  },
  {
    title: "Silent auto-updates",
    description: "New versions install in the background without interrupting your work.",
  },
  {
    title: "New-order sound alert",
    description: "A short chime plays when a paid order arrives so you never miss a job while away from the screen.",
  },
  {
    title: "Token slip between orders",
    description: "Prints a small token slip after each order so the customer can collect easily.",
  },
];

export interface Requirement {
  spec: string;
  minimum: string;
  recommended: string;
}

export const systemRequirements: Requirement[] = [
  { spec: "Operating system", minimum: "Windows 10 (64-bit)", recommended: "Windows 11 (64-bit)" },
  { spec: "RAM", minimum: "4 GB", recommended: "8 GB or more" },
  { spec: "Free disk space", minimum: "500 MB", recommended: "2 GB or more" },
  { spec: "Internet", minimum: "Any stable connection (4G hotspot works)", recommended: "Broadband or fibre" },
  { spec: "Printer driver", minimum: "Driver installed for your printer", recommended: "Latest driver from printer's official site" },
  { spec: "PC availability", minimum: "PC kept on during shop hours", recommended: "PC kept on during shop hours" },
];

export interface ReleaseNote {
  version: string;
  date: string;
  changes: string[];
}

export const releaseNotes: ReleaseNote[] = [
  {
    version: "1.0.0", // PLACEHOLDER
    date: "2026-01-01", // PLACEHOLDER
    changes: [
      "First public release.",
      "Auto-print routing for laser and ink-tank printers.",
      "Offline queue with automatic resume.",
      "Token slip printing between orders.",
      "Silent auto-updates via built-in updater.",
    ],
  },
];

export interface FaqItem {
  q: string;
  a: string;
}

export const desktopFaqs: FaqItem[] = [
  {
    q: "Does the PC need to stay on?",
    a: "Yes. The app can only receive and print orders while the PC is on and connected to the internet. We recommend leaving it on during shop hours.",
  },
  {
    q: "What if the internet goes down?",
    a: "Any orders that arrived before the cut stay in the offline queue and print automatically as soon as the connection is restored. Orders that arrive while you are offline will be held on the server and delivered to your app when it reconnects.",
  },
  {
    q: "Can I use two PCs?",
    a: "Yes. You can install the app on more than one PC and assign different printers to each. Contact support to set up a multi-PC configuration.",
  },
  {
    q: "Which printers work?",
    a: "Any printer whose Windows driver is installed on the PC. If a printer prints from Microsoft Word on the same PC, it will work with Printxpress Solution Print ATM. Driver-only printers such as the HP LaserJet M1005/1020 and Canon LBP2900 are supported.",
  },
  {
    q: "Does it work on Windows 7 or 32-bit Windows?",
    a: "No. The app requires Windows 10 or Windows 11 (64-bit only). Windows 7 is no longer supported by Microsoft and cannot receive security updates.",
  },
  {
    q: "Is the app free?",
    a: "The app is free to download and install. Auto-print speed depends on your Printxpress Solution plan — the Starter plan prints within about 30 seconds of payment, while paid plans are faster. See the Plans section above.",
  },
  {
    q: "How do updates work?",
    a: "The app checks for updates in the background and installs them silently, without interrupting printing. No action needed from you.",
  },
  {
    q: "How do I uninstall?",
    a: "Open Windows Settings → Apps → Installed apps, find 'Printxpress Solution Print ATM', and click Uninstall. No files are left behind.",
  },
  {
    q: "What if a print fails?",
    a: "The app shows the failed job in the queue with an error reason. You can retry it with one tap, or mark it as printed if you completed it manually. The customer is notified automatically.",
  },
  {
    q: "Is my customers' data safe?",
    a: "Files are downloaded over an encrypted connection. They are deleted from your PC right after printing and from the Printxpress Solution server within 2 hours. Your customers' files are never stored permanently on your PC.",
  },
];
