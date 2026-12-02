"use client";

import { useId } from "react";
import { BookOpen, Camera, FileText, Layers, Paperclip, Square } from "lucide-react";
import { ChoiceGroup } from "@/components/ui/choice-group";
import { NumberStepper } from "@/components/ui/number-stepper";
import { Label } from "@/components/ui/input";
import { parsePageRange } from "@/lib/page-range";
import { bindingPrice, bindingRules, bindingUnavailableReason, estimateFile, rateCard } from "@/lib/pricing";
import { cn, formatINR } from "@/lib/utils";
import type { Binding, DocumentPrintOptions, PhotoPrintOptions, PrintOptions, UploadedFile } from "@/types/order";

const bindingIcons: Record<Binding, React.ReactNode> = {
  none: <Square className="size-4" />,
  staple: <Paperclip className="size-4" />,
  spiral: <Layers className="size-4" />,
  hard: <BookOpen className="size-4" />,
};

function Row({ label, htmlFor, children, hint }: { label: string; htmlFor?: string; children: React.ReactNode; hint?: React.ReactNode }) {
  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between gap-2">
        {htmlFor ? <Label htmlFor={htmlFor}>{label}</Label> : <p className="text-sm font-medium">{label}</p>}
        {hint}
      </div>
      {children}
    </div>
  );
}

export function PrintOptionsForm({
  file,
  onChange,
  onModeChange,
  className,
}: {
  file: UploadedFile;
  onChange: (patch: Partial<PrintOptions>) => void;
  onModeChange?: (mode: "document" | "photo") => void;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const o = file.options;

  return (
    <div className={cn("grid gap-5", className)}>
      {file.kind === "image" && onModeChange && (
        <Row label="Print as">
          <ChoiceGroup
            name={`${uid}-mode`}
            ariaLabel="Print as"
            value={o.type}
            onChange={onModeChange}
            options={[
              { value: "photo", label: "Photo print", description: "Photo paper", icon: <Camera className="size-4" /> },
              { value: "document", label: "Document page", description: "Plain paper", icon: <FileText className="size-4" /> },
            ]}
          />
        </Row>
      )}
      {o.type === "document" ? (
        <DocumentOptions uid={uid} file={file} o={o} onChange={onChange} />
      ) : (
        <PhotoOptions uid={uid} o={o} onChange={onChange} />
      )}
    </div>
  );
}

function DocumentOptions({
  uid,
  file,
  o,
  onChange,
}: {
  uid: string;
  file: UploadedFile;
  o: DocumentPrintOptions;
  onChange: (patch: Partial<DocumentPrintOptions>) => void;
}) {
  const total = file.pageCount ?? 0;
  const range = total ? parsePageRange(o.pageRange, total) : null;
  const selected = range?.ok ? range.pages.length : 0;
  const rate = rateCard.perSide;

  return (
    <>
      <Row label="Colour">
        <ChoiceGroup
          name={`${uid}-color`}
          ariaLabel="Colour"
          value={o.colorMode}
          onChange={(colorMode) => onChange({ colorMode })}
          options={[
            { value: "bw", label: "Black & White", description: `${formatINR(rate.bw[o.paperSize].single)} single · ${formatINR(rate.bw[o.paperSize].double * 2)} both sides` },
            { value: "color", label: "Colour", description: `${formatINR(rate.color[o.paperSize].single)} single · ${formatINR(rate.color[o.paperSize].double * 2)} both sides` },
          ]}
        />
      </Row>

      <div className="grid gap-5 sm:grid-cols-2">
        <Row label="Sides">
          <ChoiceGroup
            name={`${uid}-sides`}
            ariaLabel="Sides"
            size="sm"
            value={o.sides}
            onChange={(sides) => onChange({ sides })}
            options={[
              { value: "single", label: "Single-sided" },
              { value: "double", label: "Double-sided" },
            ]}
          />
        </Row>
        <Row label="Paper size">
          <ChoiceGroup
            name={`${uid}-size`}
            ariaLabel="Paper size"
            size="sm"
            value={o.paperSize}
            onChange={(paperSize) => onChange({ paperSize, binding: paperSize === "A3" && o.binding === "hard" ? "none" : o.binding })}
            options={[
              { value: "A4", label: "A4" },
              { value: "A3", label: "A3" },
            ]}
          />
        </Row>
      </div>

      <div className="grid gap-5 sm:grid-cols-[auto_1fr]">
        <Row label="Copies" htmlFor={`${uid}-copies`}>
          <NumberStepper id={`${uid}-copies`} ariaLabel="copies" value={o.copies} onChange={(copies) => onChange({ copies })} />
        </Row>
        <Row
          label="Pages"
          htmlFor={`${uid}-range`}
          hint={
            total > 0 && range?.ok ? (
              <span className="text-xs text-muted-foreground">
                {selected} of {total} selected
              </span>
            ) : null
          }
        >
          <input
            id={`${uid}-range`}
            type="text"
            inputMode="text"
            autoComplete="off"
            placeholder={total ? `All pages (1-${total})` : "All pages"}
            value={o.pageRange}
            disabled={!total}
            onChange={(e) => onChange({ pageRange: e.target.value })}
            aria-invalid={range ? !range.ok : undefined}
            aria-describedby={`${uid}-range-help`}
            className="h-11 w-full rounded-lg border-2 border-input px-3.5 text-[15px] placeholder:text-muted-foreground/70 focus:outline-none focus:shadow-shadow disabled:bg-muted aria-[invalid=true]:border-destructive sm:text-sm"
          />
          <p id={`${uid}-range-help`} className={cn("text-xs", range && !range.ok ? "text-destructive" : "text-muted-foreground")}>
            {range && !range.ok ? range.error : !total ? "Enter the page count above first" : "Leave blank for all pages, or e.g. 1-5, 8, 10-12"}
          </p>
        </Row>
      </div>

      <Row label="Binding">
        <ChoiceGroup
          name={`${uid}-binding`}
          ariaLabel="Binding"
          columns={4}
          size="sm"
          value={o.binding}
          onChange={(binding) => onChange({ binding })}
          options={(Object.keys(bindingRules) as Binding[]).map((b) => {
            const reason = selected ? bindingUnavailableReason(b, selected, o) : b === "none" ? null : "Select pages first";
            const sheets = o.sides === "double" ? Math.ceil(selected / 2) : selected;
            const desc =
              b === "none"
                ? "Loose sheets"
                : selected > 0
                  ? `+${formatINR(bindingPrice(b, sheets))} / copy`
                  : b === "spiral"
                    ? "₹30 / ₹40 / ₹70 / ₹90"
                    : b === "hard"
                      ? "₹150 / ₹160 / ₹170 / ₹190"
                      : `+${formatINR(rateCard.binding[b])} / copy`;
            return {
              value: b,
              label: bindingRules[b].label,
              description: desc,
              icon: bindingIcons[b],
              disabled: reason !== null && o.binding !== b,
              disabledReason: reason ?? undefined,
            };
          })}
        />
        {o.binding !== "none" && selected > 0 && bindingUnavailableReason(o.binding, selected, o) && (
          <p className="text-xs text-warning">
            {bindingRules[o.binding].label} isn&apos;t available for this selection ({bindingUnavailableReason(o.binding, selected, o)}). It won&apos;t be charged.
          </p>
        )}
      </Row>

      <label className="flex cursor-pointer items-start gap-3 rounded-lg border-2 border-border bg-muted/30 p-3.5 text-sm hover:bg-primary-soft/40">
        <input
          type="checkbox"
          checked={Boolean(o.editing)}
          onChange={(e) => onChange({ editing: e.target.checked })}
          className="mt-0.5 size-4 accent-primary"
        />
        <span className="flex-1">
          <span className="font-semibold">Word File / PDF Editing (+{formatINR(rateCard.editingFee)})</span>
          <span className="block text-xs text-muted-foreground">Formatting, text edits, or layout adjustments before printing.</span>
        </span>
      </label>
    </>
  );
}

function PhotoOptions({
  uid,
  o,
  onChange,
}: {
  uid: string;
  o: PhotoPrintOptions;
  onChange: (patch: Partial<PhotoPrintOptions>) => void;
}) {
  return (
    <>
      <Row label="Photo size">
        <ChoiceGroup
          name={`${uid}-psize`}
          ariaLabel="Photo size"
          columns={4}
          value={o.photoSize}
          onChange={(photoSize) => onChange({ photoSize })}
          options={[
            { value: "passport", label: "Passport", description: formatINR(rateCard.photo.passport) },
            { value: "A4", label: "A4 Glossy", description: formatINR(rateCard.photo.A4) },
            { value: "4x6", label: "4×6 in", description: formatINR(rateCard.photo["4x6"]) },
            { value: "5x7", label: "5×7 in", description: formatINR(rateCard.photo["5x7"]) },
          ]}
        />
      </Row>
      <div className="grid gap-5 sm:grid-cols-[1fr_auto]">
        <Row label="Finish">
          <ChoiceGroup
            name={`${uid}-finish`}
            ariaLabel="Finish"
            size="sm"
            value={o.finish}
            onChange={(finish) => onChange({ finish })}
            options={[
              { value: "glossy", label: "Glossy" },
              { value: "matte", label: "Matte", description: `+${formatINR(rateCard.photoMatteSurcharge)}` },
            ]}
          />
        </Row>
        <Row label="Copies" htmlFor={`${uid}-pcopies`}>
          <NumberStepper id={`${uid}-pcopies`} ariaLabel="copies" value={o.copies} onChange={(copies) => onChange({ copies })} />
        </Row>
      </div>
    </>
  );
}

/** Compact one-line summary of a file's options, used in review screens. */
export function describeOptions(file: UploadedFile): string {
  const o = file.options;
  if (o.type === "photo") return `${o.photoSize} photo · ${o.finish} · ${o.copies} ${o.copies === 1 ? "copy" : "copies"}`;
  const est = estimateFile(file);
  const parts = [
    o.colorMode === "bw" ? "B&W" : "Colour",
    o.sides === "double" ? "Double-sided" : "Single-sided",
    o.paperSize,
    `${est.pages} ${est.pages === 1 ? "page" : "pages"}`,
    `${o.copies} ${o.copies === 1 ? "copy" : "copies"}`,
  ];
  if (o.binding !== "none" && est.bindingCost > 0) parts.push(bindingRules[o.binding].label);
  if (o.editing) parts.push("Word/PDF Editing");
  return parts.join(" · ");
}
