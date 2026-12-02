import type {
  Binding,
  DocumentPrintOptions,
  PhotoPrintOptions,
  PhotoSize,
  PrintOptions,
  UploadedFile,
} from "@/types/order";
import { parsePageRange } from "./page-range";

/**
 * SAMPLE rate card (INR). Final pricing depends on the selected printing partner.
 * TODO(backend): load partner-specific rate cards from Supabase (`partner_rates` table).
 */
export const rateCard = {
  perSide: {
    // B&W: ₹2 single, ₹3 both sides (₹1.50/side)
    bw: { A4: { single: 2, double: 1.5 }, A3: { single: 5, double: 4 } },
    // Colour: ₹6 single, ₹10 both sides (₹5/side)
    color: { A4: { single: 6, double: 5 }, A3: { single: 12, double: 10 } },
  },
  binding: {
    none: 0,
    staple: 5,
    spiral: 30,
    hard: 150,
  } satisfies Record<Binding, number>,
  bindingTiers: {
    // Spiral binding: ₹30 / ₹40 / ₹70 / ₹90 depending on sheet count
    spiral: [
      { maxSheets: 50, price: 30 },
      { maxSheets: 100, price: 40 },
      { maxSheets: 200, price: 70 },
      { maxSheets: 300, price: 90 },
    ],
    // Book binding: ₹150 / ₹160 / ₹170 / ₹190 depending on sheet count
    hard: [
      { maxSheets: 100, price: 150 },
      { maxSheets: 200, price: 160 },
      { maxSheets: 300, price: 170 },
      { maxSheets: 400, price: 190 },
    ],
  },
  editingFee: 20,
  photo: {
    passport: 50,
    "4x6": 15,
    "5x7": 30,
    A4: 20,
  } satisfies Record<PhotoSize, number>,
  photoMatteSurcharge: 2,
  delivery: {
    baseFee: 20,
    includedKm: 3,
    perKm: 6,
    maxKm: 8,
    jataniExtraFee: 50,
  },
  platformFee: 5,
} as const;

export const bindingRules: Record<
  Binding,
  { label: string; description: string; minPages: number; maxSheets: number; a4Only: boolean }
> = {
  none: { label: "No binding", description: "Loose sheets", minPages: 1, maxSheets: Infinity, a4Only: false },
  staple: { label: "Staple", description: "Up to 50 sheets", minPages: 2, maxSheets: 50, a4Only: false },
  spiral: { label: "Spiral binding", description: "10 to 300 sheets (₹30–₹90)", minPages: 10, maxSheets: 300, a4Only: false },
  hard: { label: "Book binding", description: "A4, ₹150–₹190", minPages: 20, maxSheets: 400, a4Only: true },
};

/** Compute binding price per copy based on binding type and sheet count. */
export function bindingPrice(binding: Binding, sheets: number): number {
  if (binding === "spiral" || binding === "hard") {
    const tiers = rateCard.bindingTiers[binding];
    const match = tiers.find((t) => sheets <= t.maxSheets);
    return match ? match.price : tiers[tiers.length - 1].price;
  }
  return rateCard.binding[binding];
}

/** Returns null if this binding is allowed, otherwise the reason it isn't. */
export function bindingUnavailableReason(
  binding: Binding,
  pages: number,
  opts: Pick<DocumentPrintOptions, "sides" | "paperSize">,
): string | null {
  const rule = bindingRules[binding];
  const sheets = opts.sides === "double" ? Math.ceil(pages / 2) : pages;
  if (rule.a4Only && opts.paperSize !== "A4") return "A4 only";
  if (pages < rule.minPages) return `Needs ${rule.minPages}+ pages`;
  if (sheets > rule.maxSheets) return `Max ${rule.maxSheets} sheets`;
  return null;
}

export interface LineEstimate {
  pages: number;
  sheets: number;
  printCost: number;
  bindingCost: number;
  total: number;
  valid: boolean;
  error?: string;
}

const invalid = (error: string): LineEstimate => ({
  pages: 0,
  sheets: 0,
  printCost: 0,
  bindingCost: 0,
  total: 0,
  valid: false,
  error,
});

export function estimateDocument(totalPages: number, o: DocumentPrintOptions): LineEstimate {
  const range = parsePageRange(o.pageRange, totalPages);
  if (!range.ok) return invalid(range.error ?? "Invalid page range");
  const pages = range.pages.length;
  const sheets = o.sides === "double" ? Math.ceil(pages / 2) : pages;
  const perSide = rateCard.perSide[o.colorMode][o.paperSize][o.sides];
  const copies = Math.max(1, o.copies || 1);
  const printCost = pages * perSide * copies;
  const bindingAllowed = bindingUnavailableReason(o.binding, pages, o) === null;
  const bindingCost = bindingAllowed ? bindingPrice(o.binding, sheets) * copies : 0;
  const editingCost = o.editing ? rateCard.editingFee : 0;
  return { pages, sheets, printCost, bindingCost, total: printCost + bindingCost + editingCost, valid: true };
}

export function estimatePhoto(o: PhotoPrintOptions): LineEstimate {
  const copies = Math.max(1, o.copies || 1);
  const unit = rateCard.photo[o.photoSize] + (o.finish === "matte" ? rateCard.photoMatteSurcharge : 0);
  const printCost = unit * copies;
  return { pages: 1, sheets: copies, printCost, bindingCost: 0, total: printCost, valid: true };
}

export function estimateOptions(pageCount: number | null, options: PrintOptions): LineEstimate {
  if (options.type === "photo") return estimatePhoto(options);
  if (!pageCount || pageCount < 1) return invalid("Enter the page count");
  return estimateDocument(pageCount, options);
}

export function estimateFile(f: UploadedFile): LineEstimate {
  if (f.status !== "ready") return invalid("File not ready");
  return estimateOptions(f.pageCount, f.options);
}

export type DeliveryZone = "centurion_gate" | "jatani" | "standard";

export interface DeliveryEstimate {
  distanceKm: number;
  fee: number;
  serviceable: boolean;
  zone?: DeliveryZone;
  note?: string;
}

export function estimateDelivery(distanceKm: number, zone: DeliveryZone = "standard"): DeliveryEstimate {
  const d = rateCard.delivery;
  if (zone === "centurion_gate") {
    return {
      distanceKm,
      fee: 0,
      serviceable: true,
      zone,
      note: "Centurion College Main Gate · Free Delivery",
    };
  }
  const serviceable = distanceKm <= d.maxKm;
  const extraKm = Math.max(0, Math.ceil(distanceKm - d.includedKm));
  const base = d.baseFee + extraKm * d.perKm;
  if (zone === "jatani") {
    return {
      distanceKm,
      fee: base + d.jataniExtraFee,
      serviceable,
      zone,
      note: `Jatani Area · +₹${d.jataniExtraFee} Extra/Additional`,
    };
  }
  return { distanceKm, fee: base, serviceable, zone };
}

export interface OrderEstimate {
  itemsTotal: number;
  delivery: DeliveryEstimate | null;
  platformFee: number;
  total: number;
}

export function estimateOrder(
  files: UploadedFile[],
  distanceOrDelivery: number | DeliveryEstimate | null,
): OrderEstimate {
  const itemsTotal = files.reduce((sum, f) => sum + estimateFile(f).total, 0);
  const delivery =
    distanceOrDelivery == null
      ? null
      : typeof distanceOrDelivery === "number"
        ? estimateDelivery(distanceOrDelivery)
        : distanceOrDelivery;
  const platformFee = files.length ? rateCard.platformFee : 0;
  return {
    itemsTotal,
    delivery,
    platformFee,
    total: itemsTotal + platformFee + (delivery?.fee ?? 0),
  };
}

export const defaultDocumentOptions: DocumentPrintOptions = {
  type: "document",
  colorMode: "bw",
  sides: "single",
  paperSize: "A4",
  copies: 1,
  pageRange: "",
  binding: "none",
};

export const defaultPhotoOptions: PhotoPrintOptions = {
  type: "photo",
  photoSize: "4x6",
  finish: "glossy",
  copies: 1,
};
