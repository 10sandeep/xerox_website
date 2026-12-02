"use client";

import { useCallback, useId, useRef, useState } from "react";
import { CloudUpload, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ACCEPT_ATTR, ACCEPT_IMAGES_ATTR } from "@/lib/files";
import { uploadLimits } from "@/lib/config/site";
import { cn } from "@/lib/utils";

export function FileDropzone({
  onFiles,
  onBeforeOpen,
  multiple = true,
  compact = false,
  imagesOnly = false,
  className,
}: {
  onFiles: (files: File[]) => void;
  /** Called before the file picker or drop is processed. Return false to cancel. */
  onBeforeOpen?: () => boolean;
  multiple?: boolean;
  compact?: boolean;
  imagesOnly?: boolean;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const depth = useRef(0);
  const inputId = useId();

  const handle = useCallback(
    (list: FileList | null) => {
      if (!list || list.length === 0) return;
      const files = Array.from(list);
      onFiles(multiple ? files : files.slice(0, 1));
    },
    [onFiles, multiple],
  );

  const docMb = uploadLimits.maxDocumentBytes / 1024 / 1024;
  const imgMb = uploadLimits.maxImageBytes / 1024 / 1024;

  return (
    <div
      onDragEnter={(e) => {
        e.preventDefault();
        depth.current++;
        setDragging(true);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => {
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        depth.current = 0;
        setDragging(false);
        if (onBeforeOpen && !onBeforeOpen()) return;
        handle(e.dataTransfer.files);
      }}
      className={cn(
        "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed text-center transition-colors",
        compact ? "gap-2 px-4 py-6" : "gap-3 px-6 py-10 sm:py-12",
        dragging ? "border-border bg-primary-soft" : "border-border bg-muted hover:border-border",
        className,
      )}
    >
      <div
        className={cn(
          "grid place-items-center rounded-xl border-2 bg-bw text-ink",
          compact ? "size-10" : "size-12",
          dragging ? "border-primary-soft-border" : "border-border",
        )}
      >
        {imagesOnly ? <ImagePlus className="size-5" aria-hidden /> : <CloudUpload className="size-5" aria-hidden />}
      </div>
      <div>
        <p className={cn("font-semibold text-foreground", compact ? "text-sm" : "text-base")}>
          {dragging ? "Drop to upload" : imagesOnly ? "Drag & drop your photos" : "Drag & drop your files here"}
        </p>
        <p className="mt-1 text-[13px] text-muted-foreground">
          {imagesOnly ? `JPG or PNG · up to ${imgMb} MB each` : `PDF, DOCX, PPT, JPG, PNG · up to ${docMb} MB (photos ${imgMb} MB)`}
        </p>
      </div>
      {/* A real <label> opens the picker natively. Scripted input.click() is
          unreliable on mobile Safari and some Android browsers. */}
      <Button asChild variant="outline" size={compact ? "sm" : "default"} className="cursor-pointer">
        <label
          htmlFor={onBeforeOpen ? undefined : inputId}
          onClick={onBeforeOpen ? (e) => {
            e.preventDefault();
            if (onBeforeOpen()) inputRef.current?.click();
          } : undefined}
        >
          Browse files<span className="sr-only">: choose files to upload</span>
        </label>
      </Button>
      <input
        id={inputId}
        ref={inputRef}
        type="file"
        className="sr-only"
        tabIndex={-1}
        multiple={multiple}
        accept={imagesOnly ? ACCEPT_IMAGES_ATTR : ACCEPT_ATTR}
        onChange={(e) => {
          handle(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
