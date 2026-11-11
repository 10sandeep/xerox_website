import {
  BookOpen,
  Camera,
  Clock,
  FileText,
  Layers,
  type LucideIcon,
  MapPin,
  NotebookPen,
  Package,
  Palette,
  Printer,
  ReceiptIndianRupee,
  ShieldCheck,
  Truck,
  Upload,
  Settings2,
  Award,
  Zap,
  Files,
} from "lucide-react";

export interface Service {
  title: string;
  description: string;
  from: string;
  /** Landing page for this service (lib/seo/landing-pages.ts). */
  href: string;
  icon: LucideIcon;
}

export const services: Service[] = [
  { title: "PDF Printing", description: "Crisp prints straight from your PDF, exact to the page.", from: "₹2 / page", href: "/pdf-printing", icon: FileText },
  { title: "Colour Printing", description: "Vivid colour for charts, posters and presentations.", from: "₹10 / page", href: "/colour-printing", icon: Palette },
  { title: "Black & White", description: "Sharp, economical prints for notes and handouts.", from: "₹2 / page", href: "/black-and-white-printing", icon: Printer },
  { title: "Photo Printing", description: "Glossy or matte photo prints in 4×6, 5×7 and A4.", from: "₹15 / print", href: "/photo-printing", icon: Camera },
  { title: "Project Reports", description: "Report printing with hard binding, ready to submit.", from: "₹150 binding", href: "/project-report-printing", icon: BookOpen },
  { title: "Spiral Binding", description: "Durable spiral binding for manuals and records.", from: "₹40 / copy", href: "/project-report-printing", icon: Layers },
  { title: "Bulk Printing", description: "Large volumes for clubs, events and departments.", from: "Custom quote", href: "/bulk-printing", icon: Files },
  { title: "Assignment Printing", description: "Last-minute assignments, delivered before class.", from: "₹2 / page", href: "/assignment-printing", icon: NotebookPen },
];

export interface Step {
  title: string;
  description: string;
  icon: LucideIcon;
}

export const steps: Step[] = [
  { title: "Upload your document", description: "PDF, Word, PowerPoint or photos. Up to 50 MB per file.", icon: Upload },
  { title: "Choose print preferences", description: "Colour, sides, paper size, pages, copies and binding.", icon: Settings2 },
  { title: "Select delivery location", description: "Drop a pin on your hostel, college or home.", icon: MapPin },
  { title: "Receive your prints", description: "A nearby partner prints it and we bring it to you.", icon: Package },
];

export const reasons: Step[] = [
  { title: "Doorstep delivery", description: "To your hostel room, department or front door.", icon: Truck },
  { title: "Transparent pricing", description: "See the full estimate before you place an order.", icon: ReceiptIndianRupee },
  { title: "Quality printing", description: "Vetted print partners with laser-grade output.", icon: Award },
  { title: "Easy upload", description: "Drag, drop, done. Page count detected for PDFs.", icon: Upload },
  { title: "Secure handling", description: "Encrypted transfer and auto-deletion after delivery.", icon: ShieldCheck },
  { title: "Fast processing", description: "Orders go to the nearest partner the moment you pay.", icon: Zap },
];

export interface Testimonial {
  quote: string;
  name: string;
  detail: string;
}

/** PLACEHOLDER testimonials: replace with real, consented customer quotes before launch. */
export const testimonials: Testimonial[] = [
  {
    quote:
      "I uploaded my lab record at midnight and had it spiral bound at my hostel before my 10 AM practical. No queue at the xerox shop.",
    name: "Student name",
    detail: "B.Tech, 3rd year · Placeholder",
  },
  {
    quote:
      "Choosing only the pages I needed saved me a lot. The price shown before ordering matched exactly what I paid.",
    name: "Student name",
    detail: "B.Com, 2nd year · Placeholder",
  },
  {
    quote:
      "Our club printed 400 event flyers in colour without anyone leaving campus. Ordering took two minutes.",
    name: "Student name",
    detail: "Cultural club lead · Placeholder",
  },
];

export const faqs: { q: string; a: string }[] = [
  {
    q: "Which file formats are supported?",
    a: "PDF, Word (DOC, DOCX), PowerPoint (PPT, PPTX), and images (JPG, PNG). Documents can be up to 50 MB and photos up to 20 MB. For the most accurate layout, we recommend uploading a PDF.",
  },
  {
    q: "Can I print only selected pages?",
    a: "Yes. Enter a page range like 1-5, 8, 10-12 when configuring your document. The price updates instantly to reflect only the pages you selected.",
  },
  {
    q: "Can I upload photos?",
    a: "Yes. Upload JPG or PNG photos and choose 4×6, 5×7 or A4 sizes in a glossy or matte finish.",
  },
  {
    q: "Can I choose colour printing?",
    a: "Yes. Every document can be printed in black & white or colour, single or double-sided, on A4 or A3 paper.",
  },
  {
    q: "How do I track my order?",
    a: "After placing your order you receive an order ID. Enter it on the Track Order page to see each stage, from acceptance by the printing partner to delivery.",
  },
  {
    q: "Can I cancel my order?",
    a: "You can cancel free of charge until a printing partner accepts the order. Once printing begins, cancellation isn't possible. See our Refund & Cancellation Policy for details.",
  },
  {
    q: "How long does delivery take?",
    a: "Most orders inside our service zones are delivered the same day, typically within 2 to 4 hours depending on order size and partner availability.",
  },
  {
    q: "Are my uploaded documents secure?",
    a: "Files are transferred over encrypted connections, visible only to the partner printing your order, and automatically deleted after delivery.",
  },
];

export const pricingHighlights = [
  { label: "Black & White", price: "₹2", unit: "per side, A4", note: "₹1.50 per side when double-sided", icon: Printer },
  { label: "Colour", price: "₹10", unit: "per side, A4", note: "₹9 per side when double-sided", icon: Palette },
  { label: "Photo prints", price: "₹15", unit: "per 4×6 print", note: "5×7 ₹30 · A4 ₹60", icon: Camera },
] as const;

export const deliveryNote = { icon: Clock };
