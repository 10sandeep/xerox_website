/**
 * Service landing pages, rendered by app/(site)/[service]/page.tsx.
 *
 * Each page targets one search intent (see docs/SEO.md for the keyword map)
 * and only describes what the order flow actually supports. Prices come from
 * the rate card in lib/pricing.ts so they can never drift from the checkout.
 */
import { bindingRules, rateCard } from "@/lib/pricing";
import { uploadLimits } from "@/lib/config/site";
import { partnerHubs } from "@/lib/data/coverage";
import { serviceArea } from "./config";

const inr = (n: number) => `₹${Number.isInteger(n) ? n : n.toFixed(2)}`;
const r = rateCard;
const docMb = uploadLimits.maxDocumentBytes / 1024 / 1024;
const imgMb = uploadLimits.maxImageBytes / 1024 / 1024;

export interface LandingPage {
  slug: string;
  /** <title> without the brand suffix. Keep under ~60 characters with the suffix. */
  metaTitle: string;
  /** ~140–160 characters. */
  metaDescription: string;
  h1: string;
  eyebrow: string;
  intro: string;
  serviceName: string;
  serviceType: string;
  benefits: { title: string; text: string }[];
  sections: { heading: string; paragraphs?: string[]; list?: string[] }[];
  pricing: { label: string; value: string; note?: string }[];
  /** "images" limits the formats block to photo files. */
  formats?: "documents" | "images";
  steps?: string[];
  faqs: { q: string; a: string }[];
  related: string[];
  /** Local page: indexable only once serviceArea.confirmed is true. */
  city?: string;
}

const P = {
  bw: { label: "Black & white, A4", value: `${inr(r.perSide.bw.A4.single)} / side`, note: `${inr(r.perSide.bw.A4.double)} / side double-sided` },
  bwA3: { label: "Black & white, A3", value: `${inr(r.perSide.bw.A3.single)} / side`, note: `${inr(r.perSide.bw.A3.double)} / side double-sided` },
  color: { label: "Colour, A4", value: `${inr(r.perSide.color.A4.single)} / side`, note: `${inr(r.perSide.color.A4.double)} / side double-sided` },
  colorA3: { label: "Colour, A3", value: `${inr(r.perSide.color.A3.single)} / side`, note: `${inr(r.perSide.color.A3.double)} / side double-sided` },
  staple: { label: "Staple", value: inr(r.binding.staple), note: bindingRules.staple.description },
  spiral: { label: "Spiral binding", value: `${inr(r.binding.spiral)} / copy`, note: bindingRules.spiral.description },
  hard: { label: "Hard binding", value: `${inr(r.binding.hard)} / copy`, note: `A4, ${bindingRules.hard.minPages}+ pages` },
  photo46: { label: "Photo 4×6", value: `${inr(r.photo["4x6"])} / print`, note: `Matte +${inr(r.photoMatteSurcharge)}` },
  photo57: { label: "Photo 5×7", value: `${inr(r.photo["5x7"])} / print` },
  photoA4: { label: "Photo A4", value: `${inr(r.photo.A4)} / print` },
  delivery: {
    label: "Delivery",
    value: `From ${inr(r.delivery.baseFee)}`,
    note: `Includes ${r.delivery.includedKm} km, then ${inr(r.delivery.perKm)}/km`,
  },
};

export const landingPages: LandingPage[] = [
  {
    slug: "online-document-printing",
    metaTitle: "Online Document Printing with Home Delivery",
    metaDescription:
      "Print documents online: upload PDF, Word, PowerPoint or photos, choose colour or black & white, and get your prints delivered to your door.",
    h1: "Online document printing, delivered to your door",
    eyebrow: "Document printing online",
    intro:
      "Skip the photocopy shop queue. Upload your file from a phone or laptop, set exactly how you want it printed, and a nearby printing partner prints it and sends it to your hostel, office or home. You see the full price before you order.",
    serviceName: "Online document printing and delivery",
    serviceType: "Document printing",
    benefits: [
      { title: "Every common format", text: `PDF, Word, PowerPoint, JPG and PNG. Documents up to ${docMb} MB, photos up to ${imgMb} MB.` },
      { title: "Print only what you need", text: "Pick a page range such as 1-5, 8, 10-12 and the price updates to match." },
      { title: "Colour or black & white", text: "Mix modes across files in one order: notes in black & white, charts in colour." },
      { title: "Delivered, not collected", text: "Drop a pin on your exact location. No travelling to a shop and waiting." },
    ],
    sections: [
      {
        heading: "What you can print",
        list: [
          "Assignments, lab records and college notes",
          "Project reports and theses with spiral or hard binding",
          "Resumes, forms, applications and ID document copies",
          "Presentations, handouts and study material",
          "Photos in 4×6, 5×7 and A4",
        ],
      },
      {
        heading: "An online photocopy service, without the queue",
        paragraphs: [
          "Most photocopy jobs start as a file anyway: a PDF from email, a scan on your phone, a Word document. Printing online simply sends that file to the printer directly, so there is no pen drive, no WhatsApp forwarding to a shop number and no waiting at the counter.",
          `Up to ${uploadLimits.maxFilesPerOrder} files go in one order, each with its own settings, and they arrive together.`,
        ],
      },
    ],
    pricing: [P.bw, P.color, P.spiral, P.delivery],
    faqs: [
      {
        q: "Which file should I upload for the best result?",
        a: "A PDF. It keeps fonts, margins and page breaks exactly as you see them. Word and PowerPoint files work too, but the layout can shift slightly when they are converted, so the partner confirms the final page count.",
      },
      {
        q: "Can I order several documents with different settings?",
        a: `Yes. Add up to ${uploadLimits.maxFilesPerOrder} files to one order and set colour, sides, paper size, copies and binding separately for each.`,
      },
      {
        q: "Do I need to create an account?",
        a: "You'll be asked to log in or sign up when you start an order, so you can track it and see your order history.",
      },
    ],
    related: ["pdf-printing", "colour-printing", "black-and-white-printing", "assignment-printing"],
  },
  {
    slug: "pdf-printing",
    metaTitle: "Print PDF Online: Fast PDF Printing & Delivery",
    metaDescription:
      "Print PDF files online. Page count is detected automatically, choose exact pages, colour or black & white, single or double-sided, then get it delivered.",
    h1: "Print PDF files online",
    eyebrow: "PDF printing",
    intro:
      "PDF is the most reliable format to print: what you see on screen is what comes out of the printer. Upload your PDF, and the page count is read automatically so your price is exact before you pay.",
    serviceName: "PDF printing",
    serviceType: "PDF document printing",
    benefits: [
      { title: "Automatic page count", text: "Pages are counted in your browser the moment you upload, so the estimate is exact." },
      { title: "Page preview", text: "See the first page before ordering, to catch the wrong file early." },
      { title: "Exact page ranges", text: "Print 1-10 and 15 only, without editing the PDF." },
      { title: "Layout stays fixed", text: "Fonts, tables and margins don't move the way they can in Word." },
    ],
    sections: [
      {
        heading: "Getting your PDF print-ready",
        list: [
          "Export from Word or Google Docs with File → Download → PDF; don't print-to-PDF from a phone screenshot.",
          "Check the page size is A4 (or A3 if that's what you want printed).",
          "Keep margins of at least 1.5 cm so nothing is trimmed at the edges.",
          "If you'll bind the document, leave a slightly wider left margin for the binding.",
          "Password-protected PDFs can't be read; remove the password before uploading.",
        ],
      },
      {
        heading: "Printing multiple PDFs",
        paragraphs: [
          `Add up to ${uploadLimits.maxFilesPerOrder} PDFs in one order. Each file keeps its own settings, so you can print one in colour and the rest in black & white, and they're delivered together.`,
        ],
      },
    ],
    pricing: [P.bw, P.color, P.bwA3, P.delivery],
    faqs: [
      {
        q: "Why does my PDF show the wrong number of pages?",
        a: "Pages are read from the PDF file itself. If the count looks wrong, the file may contain blank pages at the end, or it may be a scanned image. You can also set the page range to print only what you need.",
      },
      {
        q: "Can I print a scanned PDF?",
        a: "Yes. Scans print as they are, so the quality depends on the scan. Scanning at 300 DPI gives crisp text.",
      },
      {
        q: "Is there a size limit?",
        a: `PDFs can be up to ${docMb} MB each. If a file is larger, compress the images inside it or split it into parts.`,
      },
    ],
    related: ["online-document-printing", "black-and-white-printing", "bulk-printing", "project-report-printing"],
  },
  {
    slug: "colour-printing",
    metaTitle: "Online Colour Printing on A4 & A3 Paper",
    metaDescription:
      "Online colour printing for charts, posters, presentations and project covers. A4 or A3, single or double-sided, with doorstep delivery.",
    h1: "Online colour printing on A4 and A3",
    eyebrow: "Colour printing",
    intro:
      "Use colour where it carries meaning: graphs, diagrams, maps, presentation slides and cover pages. Choose colour for a whole file or keep the text in black & white and print the colourful pages separately to save money.",
    serviceName: "Colour printing",
    serviceType: "Colour document printing",
    benefits: [
      { title: "A4 and A3", text: "A3 for posters, charts and engineering drawings; A4 for everything else." },
      { title: "Price per side", text: `Colour is ${inr(r.perSide.color.A4.single)} per A4 side, shown before you order.` },
      { title: "Mix in one order", text: "Print the cover and charts in colour and the rest in black & white, delivered together." },
      { title: "Bound if you need it", text: "Add staple, spiral or hard binding to colour documents." },
    ],
    sections: [
      {
        heading: "When colour is worth it",
        list: [
          "Charts and graphs where lines are told apart by colour",
          "Maps, circuit diagrams and biology or chemistry illustrations",
          "Presentation handouts and slides",
          "Project covers, certificates and posters",
        ],
        paragraphs: [
          "For pages that are mostly text, black & white is sharper to read and costs much less per side.",
        ],
      },
      {
        heading: "Tips for better colour prints",
        list: [
          "Upload a PDF exported at full quality, not a compressed screenshot.",
          "Very dark backgrounds use a lot of ink and can look patchy; a light background prints cleaner.",
          "Colours on paper look slightly darker than on a bright phone screen.",
        ],
      },
    ],
    pricing: [P.color, P.colorA3, P.bw, P.delivery],
    faqs: [
      {
        q: "Can I print only some pages in colour?",
        a: "Colour is set per file. Upload the document twice, once with the page range of the colour pages in colour and once with the rest in black & white, or split the file before uploading.",
      },
      {
        q: "Do you print posters?",
        a: "Up to A3 size. Larger poster formats aren't available yet.",
      },
      {
        q: "Will the colours match my screen exactly?",
        a: "Close, but not exactly. Screens glow and paper reflects light, so prints usually look a little darker and less saturated.",
      },
    ],
    related: ["black-and-white-printing", "photo-printing", "project-report-printing", "pdf-printing"],
  },
  {
    slug: "black-and-white-printing",
    metaTitle: "Black and White Printing Online from ₹2 a Page",
    metaDescription: `Affordable black and white document printing online: ${inr(r.perSide.bw.A4.single)} per A4 side, ${inr(r.perSide.bw.A4.double)} double-sided. Notes, assignments and reports delivered.`,
    h1: "Black and white printing, online",
    eyebrow: "Black & white printing",
    intro:
      "For text-heavy documents, black & white is the sharpest and most affordable choice. It's what most photocopy shop jobs are: notes, assignments, question papers and forms, now ordered from your phone.",
    serviceName: "Black and white printing",
    serviceType: "Black and white document printing",
    benefits: [
      { title: "Lowest price per page", text: `${inr(r.perSide.bw.A4.single)} per A4 side, ${inr(r.perSide.bw.A4.double)} when double-sided.` },
      { title: "Sharp, readable text", text: "Laser output that stays crisp for highlighted, annotated study material." },
      { title: "Double-sided saves more", text: "Halve the sheets, the weight and the binding thickness." },
      { title: "Any quantity", text: "Up to 500 copies per file, from a single form to a full class set." },
    ],
    sections: [
      {
        heading: "Best for",
        list: [
          "College notes and study material",
          "Assignments and lab records",
          "Previous years' question papers",
          "Forms, applications, resumes and document copies",
        ],
      },
      {
        heading: "Single or double-sided?",
        paragraphs: [
          "Double-sided printing costs less per side and uses half the paper, which also makes thick notes easier to carry and bind. Choose single-sided for anything you'll submit where the instructions ask for it, such as some assignments and official forms.",
        ],
      },
    ],
    pricing: [P.bw, P.bwA3, P.staple, P.delivery],
    faqs: [
      {
        q: "Can I print a colour PDF in black & white?",
        a: "Yes. Choose black & white and colours are printed in shades of grey. Check that charts still make sense without colour.",
      },
      {
        q: "Is this the same as photocopying?",
        a: "It's the same result, printed directly from your file instead of copied from paper, so the quality is usually better.",
      },
      {
        q: "What paper is used?",
        a: "Standard A4 or A3 office paper, chosen per file.",
      },
    ],
    related: ["assignment-printing", "student-printing", "bulk-printing", "colour-printing"],
  },
  {
    slug: "assignment-printing",
    metaTitle: "Print Assignments Online, Delivered Before Class",
    metaDescription:
      "Print college assignments and lab records online. Upload the file, choose pages and binding, and get it delivered to your hostel or campus.",
    h1: "Print assignments online",
    eyebrow: "Assignment printing",
    intro:
      "Finished the assignment late at night? Upload it, choose the pages and binding, and get it delivered instead of finding an open print shop before your first class. You'll see the exact price before you place the order.",
    serviceName: "Assignment printing",
    serviceType: "Assignment and lab record printing",
    benefits: [
      { title: "Upload from your phone", text: "Straight from email, Drive or WhatsApp downloads." },
      { title: "Staple or spiral", text: `Staple for short assignments, spiral (${inr(r.binding.spiral)}) for lab records.` },
      { title: "Exact pages only", text: "Reprint just the corrected pages with a page range." },
      { title: "Delivered on campus", text: "Drop a pin on your hostel block or department." },
    ],
    sections: [
      {
        heading: "Before you submit: a quick checklist",
        list: [
          "Your name, roll number, subject and date are on the first page.",
          "The page size is A4 and margins match your college's guidelines.",
          "Pages are numbered and in the right order.",
          "Diagrams are legible in black & white, or printed in colour.",
          "You've saved the final version as a PDF so the layout doesn't shift.",
        ],
      },
      {
        heading: "Lab records and practical files",
        paragraphs: [
          "Lab records are usually long and handled every week, so spiral binding is the common choice: it opens flat and lasts the semester. Add a colour cover page as a separate file if your department wants one.",
        ],
      },
    ],
    pricing: [P.bw, P.staple, P.spiral, P.delivery],
    faqs: [
      {
        q: "How quickly will my assignment arrive?",
        a: "Most orders inside our delivery zones arrive the same day, typically within 2 to 4 hours depending on size and partner availability. Order early for a morning deadline.",
      },
      {
        q: "Can I print handwritten assignments?",
        a: "Yes. Scan the pages with a scanner app as a PDF in good light, then upload the PDF.",
      },
      {
        q: "I found a mistake after ordering. Can I change it?",
        a: "You can cancel for free until a printing partner accepts the order, then place a new one. See the Refund & Cancellation Policy for details.",
      },
    ],
    related: ["student-printing", "black-and-white-printing", "project-report-printing", "pdf-printing"],
  },
  {
    slug: "photo-printing",
    metaTitle: "Print Photos Online: 4×6, 5×7 & A4 Prints",
    metaDescription: `Print photos online in 4×6, 5×7 or A4, glossy or matte. From ${inr(r.photo["4x6"])} per print, uploaded from your phone and delivered to you.`,
    h1: "Print photos online",
    eyebrow: "Photo printing",
    intro:
      "Turn phone photos into prints for albums, project boards, gifts and room walls. Upload JPG or PNG files, pick a size and finish, and set the number of copies for each photo.",
    serviceName: "Photo printing",
    serviceType: "Photo printing",
    formats: "images",
    benefits: [
      { title: "Three sizes", text: `4×6 (${inr(r.photo["4x6"])}), 5×7 (${inr(r.photo["5x7"])}) and A4 (${inr(r.photo.A4)}).` },
      { title: "Glossy or matte", text: `Glossy for vivid colour, matte (+${inr(r.photoMatteSurcharge)}) for no glare.` },
      { title: "Straight from your phone", text: `JPG and PNG up to ${imgMb} MB each.` },
      { title: "Copies per photo", text: "Order several copies of one photo and one of another, in one go." },
    ],
    sections: [
      {
        heading: "Getting a sharp photo print",
        list: [
          "Upload the original photo, not a screenshot or a WhatsApp-compressed copy.",
          "For 4×6, a photo of about 1200×1800 pixels or more prints sharply; for A4, aim for 2500×3500.",
          "Phone photos are 3:4, while 4×6 prints are 2:3, so the edges may be trimmed slightly.",
          "iPhone HEIC photos are converted to JPG automatically when you pick them in the browser.",
        ],
      },
      {
        heading: "Glossy or matte?",
        paragraphs: [
          "Glossy makes colours pop and suits albums and gifts. Matte has no shine, so it's easier to view under lights and on a wall, and it resists fingerprints.",
        ],
      },
    ],
    pricing: [P.photo46, P.photo57, P.photoA4, P.delivery],
    faqs: [
      { q: "Which photo formats can I upload?", a: `JPG and PNG, up to ${imgMb} MB each.` },
      {
        q: "Can I print passport-size photos?",
        a: "Not as a dedicated passport layout yet. You can print a ready-made passport sheet as a 4×6 photo.",
      },
      { q: "Can I print a photo on A4 for a project?", a: `Yes. Choose the A4 size (${inr(r.photo.A4)} per print).` },
    ],
    related: ["colour-printing", "student-printing", "online-document-printing", "project-report-printing"],
  },
  {
    slug: "project-report-printing",
    metaTitle: "Project Report & Thesis Printing with Binding",
    metaDescription: `Print project reports and theses online with spiral or hard binding (${inr(r.binding.hard)}). Colour charts, black & white text, delivered ready to submit.`,
    h1: "Project report and thesis printing",
    eyebrow: "Project report printing",
    intro:
      "Final-year project reports, internship reports and theses need to look right the first time. Upload the PDF, choose hard or spiral binding, set the number of copies for you, your guide and the department, and get them delivered bound.",
    serviceName: "Project report printing and binding",
    serviceType: "Project report and thesis printing",
    benefits: [
      { title: "Hard binding", text: `${inr(r.binding.hard)} per copy for A4 reports of ${bindingRules.hard.minPages}+ pages.` },
      { title: "Spiral binding", text: `${inr(r.binding.spiral)} per copy, ${bindingRules.spiral.description.toLowerCase()}.` },
      { title: "Multiple copies", text: "Print copies for you, your guide and the department in one order." },
      { title: "Colour where it matters", text: "Print the charts and certificate pages in colour as a separate file." },
    ],
    sections: [
      {
        heading: "Things to check before printing a project report",
        list: [
          "Certificate, declaration and acknowledgement pages are signed or ready for signatures.",
          "The table of contents page numbers match the final document.",
          "Margins follow your university format, usually with a wider left margin for binding.",
          "Figures and tables are numbered and readable in the chosen colour mode.",
          "The file is a final PDF, so no page breaks move at the last minute.",
        ],
      },
      {
        heading: "Hard binding or spiral binding?",
        paragraphs: [
          "Hard binding is the formal choice for submissions that are archived, such as final-year reports and theses. Spiral binding is cheaper, opens flat, and suits drafts, internship reports and copies for your own use.",
        ],
      },
    ],
    pricing: [P.hard, P.spiral, P.bw, P.color],
    faqs: [
      {
        q: "How do I order copies for my guide and department?",
        a: "Set the number of copies on the file. Every copy gets the binding you chose and the price updates to match before you order.",
      },
      {
        q: "Why can't I choose hard binding?",
        a: `Hard binding needs an A4 document with at least ${bindingRules.hard.minPages} pages. The option unlocks when your file meets these.`,
      },
      {
        q: "Can I print some pages in colour?",
        a: "Upload the colour pages as a separate file in colour, or choose colour for the whole report if most pages have charts.",
      },
    ],
    related: ["pdf-printing", "colour-printing", "assignment-printing", "bulk-printing"],
  },
  {
    slug: "bulk-printing",
    metaTitle: "Bulk Document Printing for Clubs & Departments",
    metaDescription:
      "Bulk document printing online: up to 500 copies per file and 10 files per order. Handouts, flyers and study material for clubs, events and offices.",
    h1: "Bulk document printing",
    eyebrow: "Bulk printing",
    intro:
      "Printing for a whole class, club or event? Set copies per file, mix colour flyers with black & white handouts, and see the total before you order, instead of negotiating at the counter.",
    serviceName: "Bulk document printing",
    serviceType: "Bulk printing",
    benefits: [
      { title: "Up to 500 copies per file", text: `And up to ${uploadLimits.maxFilesPerOrder} files in one order.` },
      { title: "Full price upfront", text: "The estimate updates as you change copies, sides and binding." },
      { title: "Double-sided to save", text: `${inr(r.perSide.bw.A4.double)} per side and half the paper.` },
      { title: "One delivery", text: "Everything arrives together at one address." },
    ],
    sections: [
      {
        heading: "Common bulk jobs",
        list: [
          "Event flyers and brochures (colour, A4 or A3)",
          "Class handouts, question banks and study material",
          "Department circulars and forms",
          "Workshop and training material with staple or spiral binding",
        ],
      },
      {
        heading: "Planning a large order",
        paragraphs: [
          "Large orders take longer to print, so place them earlier than a single document. For volumes beyond a single order, contact us by email with the page count and number of copies and we'll help you plan it.",
        ],
      },
    ],
    pricing: [P.bw, P.color, P.staple, P.spiral],
    faqs: [
      {
        q: "Do you offer discounts for bulk orders?",
        a: "The per-side price already drops for double-sided printing. For very large volumes, email us with the details.",
      },
      {
        q: "How long does a bulk order take?",
        a: "It depends on the volume and the partner's queue. Large orders can take longer than the usual same-day window, so plan ahead.",
      },
      {
        q: "Can different files go to different addresses?",
        a: "One order goes to one address. Place separate orders for different locations.",
      },
    ],
    related: ["black-and-white-printing", "colour-printing", "online-document-printing", "student-printing"],
  },
  {
    slug: "student-printing",
    metaTitle: "Student Printing: Notes, Records & Reports Delivered",
    metaDescription:
      "Printing for college students: notes, assignments, lab records and project reports printed affordably and delivered to your hostel or campus.",
    h1: "Printing for college students",
    eyebrow: "Student printing",
    intro:
      "Between classes, labs and deadlines, a trip to the print shop is time you don't have. Print notes, assignments, records and reports from your phone at per-page prices, and have them delivered to your hostel or department.",
    serviceName: "Student printing and delivery",
    serviceType: "Student document printing",
    benefits: [
      { title: "Student-friendly prices", text: `Black & white from ${inr(r.perSide.bw.A4.double)} per side double-sided.` },
      { title: "Hostel and campus delivery", text: "Drop a pin on your block, gate or department." },
      { title: "Late-night uploads", text: "Upload whenever you finish; prints are processed in partner hours." },
      { title: "No pen drive needed", text: "Upload directly from your phone, laptop or Drive." },
    ],
    sections: [
      {
        heading: "What students print most",
        list: [
          "Notes and PDFs shared by teachers and seniors",
          "Assignments and practical records",
          "Previous years' question papers before exams",
          "Mini-project and final-year reports",
          "Resumes for placements and internships",
        ],
      },
      {
        heading: "Ways to save on printing",
        list: [
          "Print double-sided: it costs less per side and halves the paper.",
          "Use the page range to skip blank or cover pages.",
          "Keep colour for charts and covers only.",
          "Combine roommates' files into one order to pay one delivery fee.",
        ],
      },
    ],
    pricing: [P.bw, P.color, P.spiral, P.delivery],
    faqs: [
      {
        q: "Can I order for my friends too?",
        a: `Yes. Add up to ${uploadLimits.maxFilesPerOrder} files in one order, each with its own settings, delivered to one address.`,
      },
      {
        q: "Do you deliver inside college campuses?",
        a: "Wherever the delivery partner can reach. Pin a gate or reception if the campus restricts entry, and add directions in the delivery instructions.",
      },
      { q: "Can I pay on delivery?", a: "Yes, pay on delivery is available. Online payment is coming soon." },
    ],
    related: ["assignment-printing", "black-and-white-printing", "project-report-printing", "photo-printing"],
  },
  {
    slug: "printing-in-bhubaneswar",
    metaTitle: "Online Printing Service in Bhubaneswar with Delivery",
    metaDescription:
      "Online document, PDF and assignment printing in Bhubaneswar with doorstep delivery around Patia, Saheed Nagar and Khandagiri.",
    h1: "Online printing service in Bhubaneswar",
    eyebrow: "Bhubaneswar",
    intro:
      "Print documents, PDFs, assignments and photos online and get them delivered across our Bhubaneswar zones. A nearby partner prints your order, so most deliveries arrive the same day.",
    serviceName: "Document printing and delivery in Bhubaneswar",
    serviceType: "Document printing",
    city: "Bhubaneswar",
    benefits: [
      { title: "Local printing partners", text: "Your order is printed close to you, which keeps delivery quick." },
      { title: "Campus and hostel delivery", text: "Drop a pin on your college, hostel or home." },
      { title: "Check your location first", text: "The coverage map tells you instantly whether we deliver to you." },
      { title: "Same pricing everywhere", text: "The price you see before ordering is the price you pay." },
    ],
    sections: [
      {
        heading: "Delivery zones in Bhubaneswar",
        paragraphs: [
          `We deliver within about ${partnerHubs[0].radiusKm} km of each partner hub: Patia, Saheed Nagar and Khandagiri. Check your exact location on the coverage map before you order.`,
        ],
      },
      {
        heading: "Popular in Bhubaneswar",
        list: [
          "Assignment and lab record printing for engineering and university students",
          "Project report printing with hard binding",
          "Colour printing for presentations and posters up to A3",
          "Resume and document copies for interviews",
        ],
      },
    ],
    pricing: [P.bw, P.color, P.hard, P.delivery],
    faqs: [
      {
        q: "Which areas of Bhubaneswar do you cover?",
        a: "Areas within our Patia, Saheed Nagar and Khandagiri zones. Use the coverage map on the homepage to check your exact address.",
      },
      {
        q: "Do you also deliver outside Bhubaneswar?",
        a: "We also have zones in Cuttack, Rourkela, Berhampur and Sambalpur. Check the coverage map for your location.",
      },
    ],
    related: ["student-printing", "assignment-printing", "project-report-printing", "online-document-printing"],
  },
];

export const getLandingPage = (slug: string) => landingPages.find((p) => p.slug === slug);

/** Whether a landing page may be indexed (local pages need a confirmed service area). */
export const isIndexable = (p: LandingPage) => !p.city || serviceArea.confirmed;
