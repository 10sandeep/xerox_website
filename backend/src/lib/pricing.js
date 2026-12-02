/**
 * Server-side pricing — mirrors frontend src/lib/pricing.ts exactly.
 * Single source of truth for price verification.
 */

const rateCard = {
  perSide: {
    bw: { A4: { single: 2, double: 1.5 }, A3: { single: 5, double: 4 } },
    color: { A4: { single: 6, double: 5 }, A3: { single: 12, double: 10 } },
  },
  binding: { none: 0, staple: 5, spiral: 30, hard: 150 },
  bindingTiers: {
    spiral: [
      { maxSheets: 50, price: 30 },
      { maxSheets: 100, price: 40 },
      { maxSheets: 200, price: 70 },
      { maxSheets: 300, price: 90 },
    ],
    hard: [
      { maxSheets: 100, price: 150 },
      { maxSheets: 200, price: 160 },
      { maxSheets: 300, price: 170 },
      { maxSheets: 400, price: 190 },
    ],
  },
  editingFee: 20,
  photo: { passport: 50, "4x6": 15, "5x7": 30, A4: 20 },
  photoMatteSurcharge: 2,
  delivery: { baseFee: 20, includedKm: 3, perKm: 6, maxKm: 8 },
  platformFee: 5,
};

const bindingRules = {
  none: { minPages: 1, maxSheets: Infinity, a4Only: false },
  staple: { minPages: 2, maxSheets: 50, a4Only: false },
  spiral: { minPages: 10, maxSheets: 300, a4Only: false },
  hard: { minPages: 20, maxSheets: 400, a4Only: true },
};

function bindingPrice(binding, sheets) {
  if (binding === "spiral" || binding === "hard") {
    const tiers = rateCard.bindingTiers[binding];
    const match = tiers.find((t) => sheets <= t.maxSheets);
    return match ? match.price : tiers[tiers.length - 1].price;
  }
  return rateCard.binding[binding];
}

/**
 * Parse a page range like "1-5, 8, 10-12" into an array of page numbers.
 * Returns all pages (1..totalPages) if range is empty.
 */
function parsePageRange(range, totalPages) {
  if (!range || range.trim() === "") {
    return { ok: true, pages: Array.from({ length: totalPages }, (_, i) => i + 1) };
  }
  const pages = new Set();
  const parts = range.split(",");
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const match = trimmed.match(/^(\d+)\s*-\s*(\d+)$/);
    if (match) {
      const start = parseInt(match[1], 10);
      const end = parseInt(match[2], 10);
      if (start < 1 || end > totalPages || start > end) {
        return { ok: false, error: `Invalid range: ${trimmed}` };
      }
      for (let i = start; i <= end; i++) pages.add(i);
    } else {
      const num = parseInt(trimmed, 10);
      if (isNaN(num) || num < 1 || num > totalPages) {
        return { ok: false, error: `Invalid page: ${trimmed}` };
      }
      pages.add(num);
    }
  }
  return { ok: true, pages: Array.from(pages).sort((a, b) => a - b) };
}

function estimateDocument(totalPages, options) {
  const range = parsePageRange(options.pageRange, totalPages);
  if (!range.ok) return { valid: false, total: 0, error: range.error };
  const pages = range.pages.length;
  const sheets = options.sides === "double" ? Math.ceil(pages / 2) : pages;
  const perSide = rateCard.perSide[options.colorMode][options.paperSize][options.sides];
  const copies = Math.max(1, options.copies || 1);
  const printCost = pages * perSide * copies;

  const rule = bindingRules[options.binding];
  const bindingAllowed =
    !(rule.a4Only && options.paperSize !== "A4") &&
    pages >= rule.minPages &&
    sheets <= rule.maxSheets;
  const bindingCost = bindingAllowed ? bindingPrice(options.binding, sheets) * copies : 0;
  const editingCost = options.editing ? rateCard.editingFee : 0;

  return { valid: true, pages, sheets, printCost, bindingCost, total: printCost + bindingCost + editingCost };
}

function estimatePhoto(options) {
  const copies = Math.max(1, options.copies || 1);
  const unit = rateCard.photo[options.photoSize] + (options.finish === "matte" ? rateCard.photoMatteSurcharge : 0);
  const printCost = unit * copies;
  return { valid: true, pages: 1, sheets: copies, printCost, bindingCost: 0, total: printCost };
}

function estimateItem(pages, options) {
  if (options.type === "photo") return estimatePhoto(options);
  if (!pages || pages < 1) return { valid: false, total: 0, error: "Invalid page count" };
  return estimateDocument(pages, options);
}

function estimateDelivery(distanceKm) {
  const d = rateCard.delivery;
  const serviceable = distanceKm <= d.maxKm;
  const extraKm = Math.max(0, Math.ceil(distanceKm - d.includedKm));
  return { distanceKm, fee: d.baseFee + extraKm * d.perKm, serviceable };
}

function verifyOrderTotal(items, deliveryFee, platformFee, claimedTotal) {
  let itemsTotal = 0;
  for (const item of items) {
    const est = estimateItem(item.pages, item.options);
    if (!est.valid) return { ok: false, error: `Pricing error for ${item.fileName}: ${est.error}` };
    // Allow small rounding tolerance (± ₹1 per item)
    if (Math.abs(est.total - item.price) > 1) {
      return {
        ok: false,
        error: `Price mismatch for ${item.fileName}: client says ₹${item.price}, server says ₹${est.total}`,
      };
    }
    itemsTotal += est.total;
  }

  const serverTotal = itemsTotal + deliveryFee + platformFee;
  if (Math.abs(serverTotal - claimedTotal) > 2) {
    return { ok: false, error: `Total mismatch: client ₹${claimedTotal}, server ₹${serverTotal}` };
  }

  return { ok: true, itemsTotal, serverTotal };
}

module.exports = {
  rateCard,
  estimateItem,
  estimateDelivery,
  verifyOrderTotal,
};
