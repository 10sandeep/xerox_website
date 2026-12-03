"use client";

import { useId, useState } from "react";
import { Info } from "lucide-react";
import { ChoiceGroup } from "@/components/ui/choice-group";
import { NumberStepper } from "@/components/ui/number-stepper";
import { Container, SectionHeading } from "@/components/ui/misc";
import { Label } from "@/components/ui/input";
import { PriceSummary } from "@/components/print/price-summary";
import { QuickOrder } from "./quick-order";
import { fullRateList, pricingHighlights } from "@/lib/data/content";
import { estimateDelivery, estimateOptions, rateCard } from "@/lib/pricing";
import { formatINR } from "@/lib/utils";
import type { Sides } from "@/types/order";

type Kind = "bw" | "color" | "a4-glossy" | "passport";

export function Pricing() {
  const uid = useId().replace(/:/g, "");
  const [kind, setKind] = useState<Kind>("bw");
  const [pages, setPages] = useState(20);
  const [copies, setCopies] = useState(1);
  const [sides, setSides] = useState<Sides>("single");
  // Distance slider is hidden for now, so the estimate uses a typical 3 km.
  const [km] = useState(3);

  const isPhoto = kind === "a4-glossy" || kind === "passport";
  const line = isPhoto
    ? estimateOptions(1, {
        type: "photo",
        photoSize: kind === "passport" ? "passport" : "A4",
        finish: "glossy",
        copies: pages * copies,
      })
    : estimateOptions(pages, {
        type: "document",
        colorMode: kind,
        sides,
        paperSize: "A4",
        copies,
        pageRange: "",
        binding: "none",
      });
  const delivery = estimateDelivery(km);
  const total = line.total + delivery.fee + rateCard.platformFee;

  return (
    <section id="pricing" className="py-20 sm:py-24">
      <Container>
        <SectionHeading
          tilt="right"
          eyebrow="Pricing"
          title="Simple, transparent pricing"
          description="Pay per page. No subscriptions, no hidden charges. See your price before you order."
        />

        <div className="tilt-grid mt-14 grid gap-5 md:grid-cols-3">
          {pricingHighlights.map((p) => (
            <div key={p.label} data-reveal data-tilt className="rounded-base border-2 border-border bg-bw shadow-shadow p-6">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <p.icon className="size-4 text-ink" aria-hidden /> {p.label}
              </div>
              <p className="mt-4 flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-bold">{p.price}</span>
                <span className="text-sm text-muted-foreground">{p.unit}</span>
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{p.note}</p>
            </div>
          ))}
        </div>

        <div data-reveal className="mt-6 rounded-base border-2 border-border bg-bw p-6 shadow-shadow">
          <h3 className="font-sans text-base font-semibold">Online Price Details</h3>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {fullRateList.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-3 rounded-lg border-2 border-border bg-muted/40 px-3.5 py-2.5 text-sm">
                <dt className="text-muted-foreground">{item.label}</dt>
                <dd className="font-display font-bold whitespace-nowrap">{item.price}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 grid gap-2 border-t-2 border-border pt-4 text-sm sm:grid-cols-2">
            <p className="rounded-lg border-2 border-border bg-success-soft px-3.5 py-2.5 font-medium">
              <strong>Centurion College Main Gate:</strong> Delivery Free (₹0)
            </p>
            <p className="rounded-lg border-2 border-border bg-warning-soft px-3.5 py-2.5 font-medium">
              <strong>In Jatani Area:</strong> Delivery Charge ₹50 Extra / Additional
            </p>
          </div>
        </div>

        <QuickOrder />

        <div data-reveal className="mt-6 grid overflow-hidden rounded-base border-2 border-border bg-bw shadow-shadow grid-cols-1 lg:grid-cols-[1fr_360px]">
          <div className="grid gap-6 p-6 sm:p-8">
            <div>
              <h3 className="font-sans text-base font-semibold">Price calculator</h3>
              <p className="mt-1 text-sm text-muted-foreground">Estimate a typical order in seconds.</p>
            </div>
            <div className="grid gap-2">
              <p className="text-sm font-medium">Printing type</p>
              <ChoiceGroup
                name={`${uid}-kind`}
                ariaLabel="Printing type"
                columns={4}
                value={kind}
                onChange={setKind}
                options={[
                  { value: "bw", label: "B&W" },
                  { value: "color", label: "Colour" },
                  { value: "a4-glossy", label: "A4 Glossy" },
                  { value: "passport", label: "Passport" },
                ]}
              />
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor={`${uid}-pages`}>{isPhoto ? "Prints" : "Pages"}</Label>
                <NumberStepper id={`${uid}-pages`} ariaLabel={isPhoto ? "prints" : "pages"} value={pages} max={1000} onChange={setPages} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor={`${uid}-copies`}>Copies</Label>
                <NumberStepper id={`${uid}-copies`} ariaLabel="copies" value={copies} max={200} onChange={setCopies} />
              </div>
            </div>
            {!isPhoto && (
              <div className="grid gap-2">
                <p className="text-sm font-medium">Sides</p>
                <ChoiceGroup
                  name={`${uid}-sides`}
                  ariaLabel="Sides"
                  size="sm"
                  value={sides}
                  onChange={setSides}
                  options={[
                    { value: "single", label: "Single-sided" },
                    { value: "double", label: "Double-sided" },
                  ]}
                  className="max-w-md"
                />
              </div>
            )}
            {/* Delivery distance slider: hidden for now. Uncomment to bring it back
                (and restore `setKm` in the useState above).
            <div className="grid gap-3">
              <div className="flex items-baseline justify-between">
                <Label htmlFor={`${uid}-km`}>Delivery distance</Label>
                <span className="text-sm font-semibold tabular-nums">{km} km</span>
              </div>
              <input
                id={`${uid}-km`}
                type="range"
                min={1}
                max={rateCard.delivery.maxKm}
                step={1}
                value={km}
                onChange={(e) => setKm(Number(e.target.value))}
                className="w-full accent-primary"
              />
              <p className="text-xs text-muted-foreground">
                {formatINR(rateCard.delivery.baseFee)} up to {rateCard.delivery.includedKm} km, then{" "}
                {formatINR(rateCard.delivery.perKm)}/km. Up to {rateCard.delivery.maxKm} km from a partner.
              </p>
            </div>
            */}
          </div>
          <aside className="flex flex-col gap-4 border-t-2 border-border bg-muted p-6 sm:p-8 lg:border-t-0 lg:border-l-2">
            <h3 className="font-sans text-sm font-semibold">Your estimate</h3>
            <PriceSummary
              note={false}
              lines={[
                { label: "Printing", value: line.total },
                { label: "Delivery", value: delivery.fee /* , detail: `${km} km` */ },
                { label: "Platform fee", value: rateCard.platformFee },
              ]}
              total={total}
            />
            <p className="mt-auto flex gap-2 rounded-xl border-2 border-border bg-bw p-3.5 text-xs leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 size-3.5 shrink-0 text-ink" aria-hidden />
              Final pricing depends on the selected printing partner. You&apos;ll always see the full amount before
              placing your order.
            </p>
          </aside>
        </div>
      </Container>
    </section>
  );
}
