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
  { title: "Colour Printing", description: "Vivid colour for charts, posters and presentations.", from: "₹6 single · ₹10 both sides", href: "/colour-printing", icon: Palette },
  { title: "Black & White", description: "Sharp, economical prints for notes and handouts.", from: "₹2 single · ₹3 both sides", href: "/black-and-white-printing", icon: Printer },
  { title: "Photo & Passport", description: "Passport size (₹50) & A4 Glossy prints (₹20), plus 4×6 & 5×7.", from: "₹15 – ₹50", href: "/photo-printing", icon: Camera },
  { title: "Book Binding", description: "Report printing with durable hard book binding.", from: "₹150 / ₹160 / ₹170 / ₹190", href: "/project-report-printing", icon: BookOpen },
  { title: "Spiral Binding", description: "Durable spiral binding for manuals and lab records.", from: "₹30 / ₹40 / ₹70 / ₹90", href: "/project-report-printing", icon: Layers },
  { title: "Word / PDF Editing", description: "Formatting, text corrections & layout fixes before printing.", from: "₹20 / file", href: "/order", icon: NotebookPen },
  { title: "Bulk Printing", description: "Large volumes for clubs, events and departments.", from: "Custom quote", href: "/bulk-printing", icon: Files },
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
  { label: "Black & White", price: "₹2", unit: "single side, A4", note: "Both sides: ₹3 per sheet", icon: Printer },
  { label: "Colour", price: "₹6", unit: "single side, A4", note: "Both sides: ₹10 per sheet", icon: Palette },
  { label: "Photo & Glossy", price: "₹20", unit: "A4 Glossy print", note: "Passport Size Photo: ₹50", icon: Camera },
] as const;

export const fullRateList = [
  { label: "Word File / PDF Editing", price: "₹20" },
  { label: "Book Binding", price: "₹150 / ₹160 / ₹170 / ₹190" },
  { label: "Spiral Binding", price: "₹30 / ₹40 / ₹70 / ₹90" },
  { label: "Passport Size Photo", price: "₹50" },
  { label: "A4 Glossy Print", price: "₹20" },
  { label: "B&W (Single side)", price: "₹2" },
  { label: "B&W Both Sides", price: "₹3" },
  { label: "Color (Single side)", price: "₹6" },
  { label: "Color Both Sides", price: "₹10" },
] as const;

export const deliveryNote = { icon: Clock };
