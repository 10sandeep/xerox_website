/**
 * Blog articles (printing guides), rendered by app/(site)/blog.
 *
 * Content blocks keep articles in plain data: add a post by appending to
 * `posts`. Inline links use [text](/path) and bold uses **text**.
 * Author is the brand team: don't attribute articles to a named person
 * unless that person really wrote or reviewed them.
 */
import { bindingRules, rateCard } from "@/lib/pricing";
import { uploadLimits } from "@/lib/config/site";

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "tip"; text: string };

export interface Post {
  slug: string;
  title: string;
  /** <title> override when the H1 is long. */
  metaTitle?: string;
  description: string;
  category: "How-to" | "Guides" | "Comparisons";
  published: string;
  updated: string;
  readMinutes: number;
  body: Block[];
  /** Landing pages to link at the end. */
  related: string[];
}

const inr = (n: number) => `₹${Number.isInteger(n) ? n : n.toFixed(2)}`;
const r = rateCard;
const LAUNCH = "2026-11-11";

export const posts: Post[] = [
  {
    slug: "how-to-print-pdf-documents-online",
    title: "How to Print PDF Documents Online",
    description: "A step-by-step guide to printing a PDF online: preparing the file, choosing pages and settings, and getting the prints delivered.",
    category: "How-to",
    published: LAUNCH,
    updated: LAUNCH,
    readMinutes: 4,
    related: ["pdf-printing", "online-document-printing"],
    body: [
      { type: "p", text: "PDF is the safest format to print because it locks the layout: fonts, margins, tables and page breaks look the same on every device. Printing a PDF online takes about two minutes once the file is ready." },
      { type: "h2", text: "1. Make sure the PDF is the final version" },
      { type: "p", text: "Open the PDF and scroll through every page. Look for blank pages at the end, pages in the wrong orientation, and anything cut off at the edges. It's much cheaper to fix a page now than to reprint it later." },
      { type: "ul", items: [
        "Page size should be A4 unless you specifically want A3.",
        "Keep at least 1.5 cm of margin on every side.",
        "Remove any password protection; protected files can't be read for printing.",
      ] },
      { type: "h2", text: "2. Upload the file" },
      { type: "p", text: `Go to [Order prints](/order) and upload the PDF from your phone or computer. Files up to ${uploadLimits.maxDocumentBytes / 1024 / 1024} MB are supported. The page count is read automatically, and you'll see a preview of the first page so you can confirm it's the right file.` },
      { type: "h2", text: "3. Choose your print settings" },
      { type: "ul", items: [
        `**Colour or black & white.** Black & white is ${inr(r.perSide.bw.A4.single)} per A4 side; colour is ${inr(r.perSide.color.A4.single)}. Use colour only where it adds meaning.`,
        "**Single or double-sided.** Double-sided is cheaper per side and uses half the paper.",
        "**Page range.** Print only the pages you need, for example `1-5, 8, 10-12`.",
        "**Copies and binding.** Staple, spiral or hard binding, depending on the page count.",
      ] },
      { type: "tip", text: "If only a few pages have colour charts, upload the file twice: once in black & white for the text pages and once in colour with the chart pages as the page range." },
      { type: "h2", text: "4. Set the delivery location and order" },
      { type: "p", text: "Drop a pin on your hostel, college or home and add directions for the delivery partner. Review the total, which includes printing, delivery and the platform fee, then place the order and track it with your order ID." },
      { type: "h2", text: "Common problems" },
      { type: "ul", items: [
        "**The page count looks wrong:** the PDF may include blank trailing pages. Use a page range to skip them.",
        "**Text looks blurry in the preview:** the PDF may be a low-resolution scan. Rescan at 300 DPI if you can.",
        "**The file is too large:** compress the images inside it, or split the PDF into two files.",
      ] },
    ],
  },
  {
    slug: "how-to-print-college-assignments",
    title: "How to Print College Assignments (Without Last-Minute Panic)",
    metaTitle: "How to Print College Assignments",
    description: "Format, check and print college assignments the right way: page setup, front page details, binding choices and timing your order.",
    category: "How-to",
    published: LAUNCH,
    updated: LAUNCH,
    readMinutes: 4,
    related: ["assignment-printing", "student-printing"],
    body: [
      { type: "p", text: "Most assignment printing problems are formatting problems discovered too late: a missing roll number, a table split across pages, or margins that don't match the guidelines. A few minutes of checking avoids a reprint." },
      { type: "h2", text: "Set up the document correctly" },
      { type: "ul", items: [
        "Use A4 page size and the font and line spacing your department asks for (often 12 pt with 1.5 spacing).",
        "Put your name, roll number, subject, course code and submission date on the first page.",
        "Add page numbers in the footer.",
        "Keep headings with the paragraph that follows them so they don't sit alone at the bottom of a page.",
      ] },
      { type: "h2", text: "Export to PDF before printing" },
      { type: "p", text: "Word and Google Docs files can reflow when opened on another computer, moving tables and images. Export a PDF (File → Download → PDF document in Google Docs, or File → Save As → PDF in Word) and check it once more." },
      { type: "h2", text: "Choose the right binding" },
      { type: "ul", items: [
        `**Staple** (${inr(r.binding.staple)}): short assignments, up to ${bindingRules.staple.maxSheets} sheets.`,
        `**Spiral** (${inr(r.binding.spiral)}): lab records and long assignments, ${bindingRules.spiral.minPages} to ${bindingRules.spiral.maxSheets} sheets.`,
        "**No binding**: when you'll put pages in your own file or folder.",
      ] },
      { type: "h2", text: "Print single-sided or double-sided?" },
      { type: "p", text: "Follow your teacher's instructions; some assignments must be single-sided. Otherwise double-sided saves money and paper." },
      { type: "h2", text: "Order with time to spare" },
      { type: "p", text: "Delivery inside service zones is usually the same day, but partners have working hours. If the deadline is the next morning, order the evening before. [Assignment printing](/assignment-printing) lets you upload from your phone and pin your hostel as the delivery point." },
      { type: "tip", text: "Found a mistake on one page after printing? Reprint just that page with a page range instead of the whole assignment." },
    ],
  },
  {
    slug: "colour-vs-black-and-white-printing",
    title: "Colour Printing vs Black and White Printing: Which Should You Choose?",
    metaTitle: "Colour vs Black and White Printing",
    description: "When colour printing is worth the extra cost, when black and white is better, and how to mix both in one order to save money.",
    category: "Comparisons",
    published: LAUNCH,
    updated: LAUNCH,
    readMinutes: 3,
    related: ["colour-printing", "black-and-white-printing"],
    body: [
      { type: "p", text: `Colour costs about ${Math.round(r.perSide.color.A4.single / r.perSide.bw.A4.single)} times more per page than black & white (${inr(r.perSide.color.A4.single)} vs ${inr(r.perSide.bw.A4.single)} per A4 side). That's worth it for some pages and wasted on others.` },
      { type: "h2", text: "Choose black and white for" },
      { type: "ul", items: [
        "Notes, textbooks and study material",
        "Assignments and reports that are mostly text",
        "Forms, applications and document copies",
        "Anything you'll highlight or annotate",
      ] },
      { type: "p", text: "Black text on white paper is also the most readable, and laser black & white prints don't smudge when highlighted." },
      { type: "h2", text: "Choose colour for" },
      { type: "ul", items: [
        "Graphs where lines or bars are distinguished only by colour",
        "Maps, diagrams, circuit and anatomy illustrations",
        "Presentation handouts, posters and flyers",
        "Cover pages and certificates",
      ] },
      { type: "h2", text: "Test before you decide" },
      { type: "p", text: "Not sure a chart works in grey? Set your PDF viewer or printer preview to greyscale. If two lines become the same grey, either print that page in colour or change the chart to use different line styles (solid, dashed, dotted)." },
      { type: "h2", text: "Mix both in one order" },
      { type: "p", text: "You don't have to pick one mode for a whole report. Upload the text pages in black & white and the chart pages in colour as a second file. Both arrive together in one delivery." },
      { type: "tip", text: "Double-sided printing lowers the per-side price in both modes." },
    ],
  },
  {
    slug: "how-to-prepare-project-report-for-printing",
    title: "How to Prepare a Project Report for Printing",
    description: "Page order, margins, numbering, figures and binding: a practical guide to preparing a final-year or internship project report for printing.",
    category: "Guides",
    published: LAUNCH,
    updated: LAUNCH,
    readMinutes: 5,
    related: ["project-report-printing", "pdf-printing"],
    body: [
      { type: "p", text: "A project report is usually printed in several copies and hard bound, which makes mistakes expensive. Prepare it in this order and you'll only print once." },
      { type: "h2", text: "Get the page order right" },
      { type: "ol", items: [
        "Cover page",
        "Certificate (from the guide or department)",
        "Declaration",
        "Acknowledgement",
        "Abstract",
        "Table of contents, list of figures, list of tables",
        "Chapters",
        "References or bibliography",
        "Appendices",
      ] },
      { type: "p", text: "Your university may use a slightly different order; check its format document and follow it exactly." },
      { type: "h2", text: "Margins and binding" },
      { type: "p", text: "Binding takes up part of the left edge. A common format is a 3.5–4 cm left margin and 2.5 cm on the other sides. For double-sided printing, use mirrored margins so the wider margin is always on the binding side." },
      { type: "h2", text: "Page numbers" },
      { type: "p", text: "Front matter (certificate to contents) is usually numbered in Roman numerals (i, ii, iii) and the chapters in Arabic numerals starting from 1. Update the table of contents after your final edit so the numbers match." },
      { type: "h2", text: "Figures and tables" },
      { type: "ul", items: [
        "Number every figure and table by chapter (Figure 3.2, Table 4.1).",
        "Make sure screenshots and graphs are high-resolution; they'll print exactly as they appear.",
        "Decide whether charts need colour, and test them in greyscale if not.",
      ] },
      { type: "h2", text: "Export and check the PDF" },
      { type: "p", text: "Export the final file as PDF and read through it page by page. Check that no chapter starts at the bottom of a page and that no table is split awkwardly." },
      { type: "h2", text: "Choose binding and copies" },
      { type: "p", text: `Hard binding (${inr(r.binding.hard)} per copy, A4, ${bindingRules.hard.minPages}+ pages) is the formal choice for final submissions. Spiral binding (${inr(r.binding.spiral)}) suits drafts and personal copies. Count the copies you need: often one each for you, your guide and the department. See [project report printing](/project-report-printing) for options.` },
    ],
  },
  {
    slug: "best-way-to-print-college-notes",
    title: "The Best Way to Print College Notes",
    description: "Save money and paper when printing college notes: page layouts, double-sided printing, page ranges and binding that lasts the semester.",
    category: "Guides",
    published: LAUNCH,
    updated: LAUNCH,
    readMinutes: 3,
    related: ["student-printing", "black-and-white-printing"],
    body: [
      { type: "p", text: "Notes are printed in bulk and read many times, so small choices add up over a semester. Here's how to print them cheaply without making them harder to study from." },
      { type: "h2", text: "Print in black and white, double-sided" },
      { type: "p", text: `Black & white double-sided is the lowest price per side (${inr(r.perSide.bw.A4.double)} on A4) and halves the number of sheets, which makes a thick set of notes lighter and easier to bind.` },
      { type: "h2", text: "Fit two slides per page" },
      { type: "p", text: "Lecture slides waste a lot of paper at one slide per page. Before uploading, open the slides in PowerPoint or a PDF tool and export them as a handout with two slides per page. They stay readable and cost half as much." },
      { type: "h2", text: "Skip pages you don't need" },
      { type: "p", text: "Shared PDFs often include cover pages, blank pages and chapters outside your syllabus. Use a page range such as `3-40, 52-60` to print only what you'll study." },
      { type: "h2", text: "Bind notes you'll use all semester" },
      { type: "p", text: `Spiral binding (${inr(r.binding.spiral)}) opens flat on a desk and survives being carried around. For short handouts, a staple is enough.` },
      { type: "h2", text: "Share an order with friends" },
      { type: "p", text: `If your friends need the same notes, set the number of copies instead of each person ordering separately. Up to ${uploadLimits.maxFilesPerOrder} files fit in one order, so you also pay one delivery fee. See [student printing](/student-printing).` },
    ],
  },
  {
    slug: "how-to-print-multiple-pdf-files",
    title: "How to Print Multiple PDF Files at Once",
    description: "Print several PDFs in one order with different settings for each, or merge them into a single file. Here's when to do which.",
    category: "How-to",
    published: LAUNCH,
    updated: LAUNCH,
    readMinutes: 3,
    related: ["pdf-printing", "bulk-printing"],
    body: [
      { type: "p", text: "You have five PDFs to print: some in colour, one needs binding, and the rest are loose sheets. You can either upload them as separate files in one order, or merge them first. Each approach suits a different situation." },
      { type: "h2", text: "Option 1: Upload them as separate files" },
      { type: "p", text: `Add up to ${uploadLimits.maxFilesPerOrder} files to one order. Each file has its own settings: colour mode, sides, paper size, page range, copies and binding. Everything is delivered together.` },
      { type: "p", text: "Choose this when the files need **different settings** or should stay as separate sets." },
      { type: "h2", text: "Option 2: Merge them into one PDF" },
      { type: "p", text: "Merge when the files are parts of **one document** that should be bound together, such as chapters of a report. Free tools for this include the Print → Save as PDF option in most browsers, PDF editors on your computer, and the \"Combine files\" option in many PDF apps." },
      { type: "ol", items: [
        "Put the files in the right order before merging.",
        "Check that all files use the same page size.",
        "Open the merged PDF and confirm the page count and order.",
      ] },
      { type: "h2", text: "A quick way to decide" },
      { type: "ul", items: [
        "Different colour modes or binding → separate files.",
        "One bound document → merge first.",
        "Same settings but separate sets → separate files, each with its own copies.",
      ] },
      { type: "tip", text: "Upload the files one after another; each one shows its own price, and the order total updates as you go." },
    ],
  },
  {
    slug: "how-to-print-documents-from-mobile-phone",
    title: "How to Print Documents from Your Mobile Phone",
    description: "Print PDFs, Word files and photos straight from an Android phone or iPhone: finding the file, scanning paper pages, and ordering prints.",
    category: "How-to",
    published: LAUNCH,
    updated: LAUNCH,
    readMinutes: 4,
    related: ["online-document-printing", "photo-printing"],
    body: [
      { type: "p", text: "You don't need a laptop or pen drive to print. Everything from a PDF in your email to a photo in your gallery can be printed directly from your phone's browser." },
      { type: "h2", text: "Find the file on your phone" },
      { type: "ul", items: [
        "**Email attachments:** open the attachment and save or download it first.",
        "**WhatsApp documents:** open the chat, tap the document, then share or save it to Files (iPhone) or find it in the Downloads or WhatsApp Documents folder (Android).",
        "**Google Drive:** you can pick Drive files directly from the file chooser on Android; on iPhone, use \"Browse\" in the Files picker.",
      ] },
      { type: "h2", text: "Upload and choose settings" },
      { type: "p", text: "Open [Order prints](/order), tap **Browse files**, and pick the file. Your phone's file picker opens; switch between Photos and Files to find it. Then choose colour, sides, copies and binding." },
      { type: "h2", text: "Printing paper documents: scan them first" },
      { type: "p", text: "To print a paper page (a handwritten assignment or a signed form), scan it as a PDF instead of taking a plain photo:" },
      { type: "ul", items: [
        "**iPhone:** in the Notes app, tap the camera icon → Scan Documents.",
        "**Android:** in Google Drive, tap + → Scan.",
        "Scan in good light on a flat, contrasting surface, and check that all four corners are detected.",
      ] },
      { type: "h2", text: "Printing photos from your gallery" },
      { type: "p", text: "Upload the original photo rather than a screenshot or a forwarded WhatsApp copy; forwarding compresses photos and they can print blurry. iPhone HEIC photos are converted to JPG automatically when you pick them. See [photo printing](/photo-printing) for sizes." },
      { type: "tip", text: "On mobile data, large PDFs can take a while to upload. Wait for the file to show as ready before continuing." },
    ],
  },
  {
    slug: "thesis-project-report-printing-checklist",
    title: "Things to Check Before Printing a Thesis or Project Report",
    metaTitle: "Checklist Before Printing a Thesis or Project Report",
    description: "A final checklist before you print and bind a thesis or project report: signatures, numbering, references, figures, margins and copies.",
    category: "Guides",
    published: LAUNCH,
    updated: LAUNCH,
    readMinutes: 3,
    related: ["project-report-printing", "colour-printing"],
    body: [
      { type: "p", text: "Once a thesis is hard bound, nothing can be changed. Go through this checklist on the final PDF, not the Word file, right before you order." },
      { type: "h2", text: "Front matter" },
      { type: "ul", items: [
        "Your name, registration number, guide's name and department are spelled correctly on the cover and certificate.",
        "The year and month of submission are correct.",
        "Certificate and declaration pages have space for signatures, or are already signed and scanned.",
      ] },
      { type: "h2", text: "Structure and numbering" },
      { type: "ul", items: [
        "The table of contents matches the actual chapter titles and page numbers.",
        "Figure and table numbers are sequential and match their lists.",
        "Every chapter starts on a new page.",
        "Front matter uses Roman numerals and the chapters use Arabic numerals.",
      ] },
      { type: "h2", text: "Content" },
      { type: "ul", items: [
        "Every in-text citation appears in the reference list, and vice versa.",
        "Equations, symbols and special characters display correctly in the PDF.",
        "No comments, tracked changes or highlighted text remain.",
      ] },
      { type: "h2", text: "Print settings" },
      { type: "ul", items: [
        "A4 page size, with a wider left margin for the binding.",
        "Colour for pages whose figures need it, black & white for the rest.",
        "Hard binding for the final submission copies.",
        "The right number of copies: university, department, guide and your own.",
      ] },
      { type: "tip", text: "Print one spiral-bound draft first, read it on paper, then order the hard-bound copies. Errors are easier to spot on paper." },
      { type: "p", text: "Ready to print? See [project report printing](/project-report-printing) for binding options and prices." },
    ],
  },
  {
    slug: "how-to-prepare-documents-for-professional-printing",
    title: "How to Prepare Documents for Professional Printing",
    description: "File format, resolution, fonts, margins and colour: how to prepare any document so it prints exactly the way it looks on screen.",
    category: "Guides",
    published: LAUNCH,
    updated: LAUNCH,
    readMinutes: 4,
    related: ["online-document-printing", "colour-printing"],
    body: [
      { type: "p", text: "Whether it's a resume, a brochure or a report, the same few things decide whether a document prints cleanly. Get these right and the printout will match your screen." },
      { type: "h2", text: "Use PDF" },
      { type: "p", text: "PDF embeds fonts and fixes the layout. Word, PowerPoint and Google Docs files can change when opened on a different computer, especially if they use fonts the printer doesn't have." },
      { type: "h2", text: "Check image resolution" },
      { type: "p", text: "Images should be about 300 pixels per inch at their printed size. A photo that fills half an A4 page (about 10 × 15 cm) needs roughly 1200 × 1800 pixels. Images copied from websites are often too small and print blurry." },
      { type: "h2", text: "Leave safe margins" },
      { type: "p", text: "Office printers can't print to the very edge of the paper. Keep text and important graphics at least 5 mm from the edge, and more if the document will be bound." },
      { type: "h2", text: "Expect colours to look slightly different" },
      { type: "ul", items: [
        "Screens are brighter than paper, so prints look darker and less saturated.",
        "Very bright neon colours can't be reproduced exactly in print.",
        "Large dark backgrounds use a lot of ink and may look uneven.",
      ] },
      { type: "h2", text: "Pick the right paper size" },
      { type: "p", text: "Design the document at the size you'll print it (A4 or A3). Scaling a document up after designing it can blur images and change line breaks." },
      { type: "h2", text: "Do a final review of the PDF" },
      { type: "ul", items: [
        "Zoom to 100% and check images and small text.",
        "Look for blank pages and stray empty lines at page ends.",
        "Confirm the page count matches what you expect.",
      ] },
    ],
  },
  {
    slug: "online-printing-vs-photocopy-shop",
    title: "Online Printing vs Traditional Photocopy Shops",
    description: "An honest comparison of ordering prints online versus visiting a local photocopy shop: cost, time, convenience, privacy and when each makes sense.",
    category: "Comparisons",
    published: LAUNCH,
    updated: LAUNCH,
    readMinutes: 3,
    related: ["online-document-printing", "black-and-white-printing"],
    body: [
      { type: "p", text: "The neighbourhood photocopy shop isn't going anywhere, and for some jobs it's still the best choice. Here's how the two compare, so you can pick the right one for each job." },
      { type: "h2", text: "Time and convenience" },
      { type: "p", text: "Online, you upload in a couple of minutes from wherever you are and the prints come to you. At a shop, you travel there, often wait in a queue, and transfer the file by pen drive, email or WhatsApp. Online wins when you're busy or far from a shop; a shop wins when it's next door and empty." },
      { type: "h2", text: "Cost" },
      { type: "p", text: `Per-page prices are similar. Online, you also pay delivery (from ${inr(r.delivery.baseFee)}) and a small platform fee, so ordering several documents together is the most cost-effective. You see the full price upfront instead of hearing it at the counter.` },
      { type: "h2", text: "Accuracy" },
      { type: "p", text: "Online, you choose exact pages, sides and copies yourself, so nothing is lost in a verbal instruction at a busy counter. At a shop, you can check pages as they come off the printer and fix problems on the spot." },
      { type: "h2", text: "Privacy" },
      { type: "p", text: "Sending files to a shop's WhatsApp number or leaving a pen drive in a shared computer means your documents can stay on their devices. Online, files are visible only to the partner printing your order and are deleted after delivery. See the [Privacy Policy](/privacy)." },
      { type: "h2", text: "When a shop is the better choice" },
      { type: "ul", items: [
        "You need it in the next 15 minutes and the shop is close by.",
        "You need a service not offered online, such as lamination or large-format posters.",
        "You want to check paper samples or colours in person.",
      ] },
      { type: "h2", text: "When online printing is the better choice" },
      { type: "ul", items: [
        "You're in a hostel, at work, or it's late in the evening.",
        "You have several documents with different settings.",
        "You want the price and settings confirmed before anything is printed.",
      ] },
    ],
  },
];

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);
