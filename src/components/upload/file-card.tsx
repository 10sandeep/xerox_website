"use client";

import { useId, useRef } from "react";
import { FileImage, FileText, FileType2, Loader2, Presentation, RefreshCw, Trash2, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/misc";
import { ACCEPT_ATTR } from "@/lib/files";
import { cn, formatBytes } from "@/lib/utils";
import type { FileKind, UploadedFile } from "@/types/order";

const kindMeta: Record<FileKind, { label: string; Icon: typeof FileText }> = {
  pdf: { label: "PDF", Icon: FileText },
  docx: { label: "Word", Icon: FileType2 },
  ppt: { label: "PowerPoint", Icon: Presentation },
  image: { label: "Image", Icon: FileImage },
};

export function FileThumb({ file, className }: { file: UploadedFile; className?: string }) {
  const { Icon } = kindMeta[file.kind];
  return (
    <div
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-lg border-2 border-border bg-muted",
        className ?? "h-16 w-12",
      )}
    >
      {file.previewUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={file.previewUrl} alt={`Preview of ${file.name}`} className="h-full w-full object-cover object-top" />
      ) : file.status === "reading" ? (
        <Loader2 className="size-4 animate-spin text-muted-foreground" aria-hidden />
      ) : (
        <Icon className="size-5 text-muted-foreground" aria-hidden />
      )}
    </div>
  );
}

export function FileCard({
  file,
  onRemove,
  onReplace,
  onPageCount,
  className,
  children,
}: {
  file: UploadedFile;
  onRemove: () => void;
  onReplace: (f: File) => void;
  onPageCount?: (n: number | null) => void;
  className?: string;
  children?: React.ReactNode;
}) {
  const replaceRef = useRef<HTMLInputElement>(null);
  const replaceId = useId();
  const pagesId = useId();
  const meta = kindMeta[file.kind];

  return (
    <div className={cn("rounded-xl border-2 border-border bg-bw", className)}>
      <div className="flex items-start gap-3.5 p-3.5">
        <FileThumb file={file} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold" title={file.name}>
            {file.name}
          </p>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            {meta.label} · {formatBytes(file.size)}
            {file.status === "ready" && file.pageCount != null && !file.pageCountManual && (
              <> · {file.pageCount} {file.pageCount === 1 ? (file.kind === "image" ? "photo" : "page") : "pages"}</>
            )}
          </p>

          {file.status === "reading" && (
            <div className="mt-2 flex items-center gap-2">
              <Progress value={file.progress} label={`Processing ${file.name}`} className="max-w-48" />
              <span className="text-xs tabular-nums text-muted-foreground">{file.progress}%</span>
            </div>
          )}

          {file.status === "error" && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-destructive">
              <TriangleAlert className="size-3.5 shrink-0" aria-hidden /> {file.error}
            </p>
          )}

          {file.status === "ready" && file.pageCountManual && onPageCount && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <label htmlFor={pagesId} className="text-[13px] text-muted-foreground">
                Page count
              </label>
              <input
                id={pagesId}
                type="number"
                inputMode="numeric"
                min={1}
                max={2000}
                placeholder="e.g. 12"
                value={file.pageCount ?? ""}
                onChange={(e) => {
                  const n = parseInt(e.target.value, 10);
                  onPageCount(Number.isNaN(n) || n < 1 ? null : Math.min(n, 2000));
                }}
                className="h-8 w-20 rounded-md border-2 border-input px-2 text-sm focus:outline-none focus:shadow-shadow"
              />
              <span className="text-xs text-muted-foreground">Confirmed by the partner after conversion</span>
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center">
          <Button asChild variant="ghost" size="icon" className="cursor-pointer">
            <label htmlFor={replaceId} aria-label={`Replace ${file.name}`} title="Replace file">
              <RefreshCw className="text-muted-foreground" />
            </label>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove ${file.name}`}
            title="Remove file"
            onClick={onRemove}
            className="hover:text-destructive"
          >
            <Trash2 className="text-muted-foreground" />
          </Button>
          <input
            ref={replaceRef}
            id={replaceId}
            type="file"
            accept={ACCEPT_ATTR}
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onReplace(f);
              e.target.value = "";
            }}
          />
        </div>
      </div>
      {children}
    </div>
  );
}
