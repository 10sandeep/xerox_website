"use client";

import { useState } from "react";
import { ChevronRight, MapPin } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/misc";
import { LocationPicker, type PickedPlace } from "@/components/map/location-picker";
import { REGION, coveredCities, partnerHubs } from "@/lib/data/coverage";
import { cn } from "@/lib/utils";

export function Coverage() {
  const [place, setPlace] = useState<PickedPlace | null>(null);

  // At state-wide zoom the zones are small, so cities double as "jump to" buttons.
  const jumpTo = (city: string) => {
    const hub = partnerHubs.find((h) => h.city === city);
    if (hub) setPlace({ lat: hub.lat, lng: hub.lng, label: `${hub.area}, ${hub.city}` });
  };

  return (
    <section id="coverage" className="rule-t bg-muted py-20 sm:py-24">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div>
          <SectionHeading
            align="left"
            eyebrow="Delivery coverage"
            title={`Now delivering across ${REGION.name}`}
            description="Enter your college, hostel, home or address to check if we deliver to you, or pick a city below."
          />
          <ul className="tilt-grid tilt-soft mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {coveredCities.map(({ city, areas }) => {
              const active = place?.label?.endsWith(city);
              return (
                <li key={city} data-reveal="left" data-tilt>
                  <button
                    type="button"
                    onClick={() => jumpTo(city)}
                    className={cn(
                      "group flex w-full cursor-pointer items-center gap-3 rounded-base border-2 border-border px-3 py-2.5 text-left text-sm neo-press",
                      active ? "bg-main text-mtext" : "bg-bw",
                    )}
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-base border-2 border-border bg-bw">
                      <MapPin className="size-4 text-ink" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-heading">{city}</span>
                      <span className={cn("block truncate text-xs", active ? "text-mtext" : "text-muted-foreground")}>
                        {areas.length > 1 ? `${areas.length} zones · ${areas.join(", ")}` : areas[0]}
                      </span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 grid gap-2 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">
              • Centurion College Main Gate: <strong>Free Delivery (₹0)</strong>
            </p>
            <p className="font-medium text-foreground">
              • In Jatani Area: <strong>₹50 Extra / Additional Delivery Charge</strong>
            </p>
            <p>
              Each zone covers about {partnerHubs[0].radiusKm} km around a partner hub.
            </p>
          </div>
        </div>
        <div data-reveal="right" className="rounded-base border-2 border-border bg-bw p-4 shadow-shadow sm:p-5 lg:self-start">
          <LocationPicker value={place} onChange={setPlace} mapClassName="h-64 sm:h-80 lg:h-[26rem]" />
        </div>
      </Container>
    </section>
  );
}
