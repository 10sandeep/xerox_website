"use client";

import { uploadLimits } from "@/lib/config/site";
import { defaultDocumentOptions, defaultPhotoOptions } from "@/lib/pricing";
import { uid } from "@/lib/utils";
import type { FileKind, UploadedFile } from "@/types/order";

const MIME_KIND: Record<string, FileKind> = {
  "application/pdf": "pdf",
  "application/msword": "docx",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.ms-powerpoint": "ppt",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "ppt",
  "image/jpeg": "image",
  "image/png": "image",
};

const EXT_KIND: Record<string, FileKind> = {
  pdf: "pdf",
  doc: "docx",
  docx: "docx",
  ppt: "ppt",
  pptx: "ppt",
  jpg: "image",
  jpeg: "image",
  png: "image",
};

// MIME types *and* extensions: mobile pickers (Android especially) filter by MIME
// type and grey out files when only extensions are given.
export const ACCEPT_IMAGES_ATTR = "image/jpeg,image/png,.jpg,.jpeg,.png";
export const ACCEPT_ATTR = [...Object.keys(MIME_KIND), ...Object.keys(EXT_KIND).map((e) => `.${e}`)].join(",");

export function detectKind(file: File): FileKind | null {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return MIME_KIND[file.type] ?? EXT_KIND[ext] ?? null;
}

export function validateFile(
  file: File,
  opts: { imagesOnly?: boolean } = {},
): { kind: FileKind; error?: undefined } | { error: string; kind?: undefined } {
  const kind = detectKind(file);
  if (!kind) return { error: `"${file.name}" isn't supported. Use PDF, DOCX, PPT, JPG or PNG.` };
  if (opts.imagesOnly && kind !== "image") return { error: `"${file.name}" isn't a photo. Use JPG or PNG.` };
  const limit = kind === "image" ? uploadLimits.maxImageBytes : uploadLimits.maxDocumentBytes;
  if (file.size > limit) {
    return { error: `"${file.name}" is larger than ${Math.round(limit / 1024 / 1024)} MB.` };
  }
  if (file.size === 0) return { error: `"${file.name}" is empty.` };
  return { kind };
}

export function createUploadedFile(file: File, kind: FileKind, asPhoto = false): UploadedFile {
  return {
    id: uid("file"),
    file,
    name: file.name,
    size: file.size,
    kind,
    status: "reading",
    progress: 0,
    pageCount: kind === "image" ? 1 : null,
    options: kind === "image" && asPhoto ? { ...defaultPhotoOptions } : { ...defaultDocumentOptions },
  };
}

/** Reads the file into memory and reports genuine read progress. */
export function readFileWithProgress(file: File, onProgress: (pct: number) => void): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    reader.onload = () => {
      onProgress(100);
      resolve(reader.result as ArrayBuffer);
    };
    reader.onerror = () => reject(reader.error ?? new Error("Could not read file"));
    reader.readAsArrayBuffer(file);
  });
}

type PdfJs = typeof import("pdfjs-dist");
let pdfjsPromise: Promise<PdfJs> | null = null;

function loadPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist").then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      return pdfjs;
    });
  }
  return pdfjsPromise;
}

/** Returns page count and a PNG data URL of page 1. Throws on encrypted/corrupt files. */
export async function inspectPdf(data: ArrayBuffer): Promise<{ pageCount: number; previewUrl?: string }> {
  const pdfjs = await loadPdfJs();
  const doc = await pdfjs.getDocument({ data: new Uint8Array(data) }).promise;
  const pageCount = doc.numPages;
  let previewUrl: string | undefined;
  try {
    const page = await doc.getPage(1);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: 360 / base.width });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext("2d");
    if (ctx) {
      await page.render({ canvasContext: ctx, viewport }).promise;
      previewUrl = canvas.toDataURL("image/png");
    }
  } catch {
    // Preview is best-effort; the page count is what matters.
  }
  await doc.destroy();
  return { pageCount, previewUrl };
}

/**
 * Client-side processing of one file: read with progress, then extract
 * page count and preview. `onUpdate` receives partial patches.
 */
export async function processFile(f: UploadedFile, onUpdate: (patch: Partial<UploadedFile>) => void) {
  try {
    const data = await readFileWithProgress(f.file, (progress) => onUpdate({ progress }));
    if (f.kind === "pdf") {
      const info = await inspectPdf(data);
      onUpdate({ status: "ready", pageCount: info.pageCount, previewUrl: info.previewUrl });
    } else if (f.kind === "image") {
      onUpdate({ status: "ready", pageCount: 1, previewUrl: URL.createObjectURL(f.file) });
    } else {
      // DOCX/PPT page counts can't be read reliably in the browser.
      // TODO(backend): convert to PDF server-side and return the true page count.
      onUpdate({ status: "ready", pageCount: null, pageCountManual: true });
    }
  } catch (err) {
    const name = err instanceof Error ? err.name : "";
    const message = /password/i.test(name)
      ? "This PDF is password-protected. Remove the password and upload again."
      : "We couldn't read this file. It may be damaged.";
    onUpdate({ status: "error", error: message });
  }
}
