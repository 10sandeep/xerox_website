export interface PageRangeResult {
  ok: boolean;
  pages: number[];
  error?: string;
}

/**
 * Parse a page range string like "1-5, 8, 10-12" into a sorted, de-duplicated list.
 * An empty string selects every page.
 */
export function parsePageRange(input: string, totalPages: number): PageRangeResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: true, pages: Array.from({ length: totalPages }, (_, i) => i + 1) };
  }
  if (!/^[\d\s,\-]+$/.test(trimmed)) {
    return { ok: false, pages: [], error: "Use numbers, commas and dashes only (e.g. 1-5, 8)." };
  }
  const set = new Set<number>();
  for (const raw of trimmed.split(",")) {
    const part = raw.trim();
    if (!part) continue;
    const match = part.match(/^(\d+)\s*(?:-\s*(\d+))?$/);
    if (!match) return { ok: false, pages: [], error: `"${part}" is not a valid page or range.` };
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    if (start < 1 || end < 1) return { ok: false, pages: [], error: "Pages start at 1." };
    if (start > end) return { ok: false, pages: [], error: `Range "${part}" is reversed.` };
    if (end > totalPages)
      return { ok: false, pages: [], error: `Page ${end} exceeds the document's ${totalPages} pages.` };
    for (let p = start; p <= end; p++) set.add(p);
  }
  if (set.size === 0) return { ok: false, pages: [], error: "Select at least one page." };
  return { ok: true, pages: [...set].sort((a, b) => a - b) };
}
