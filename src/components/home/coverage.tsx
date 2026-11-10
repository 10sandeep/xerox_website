"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/misc";
import { LocationPicker, type PickedPlace } from "@/components/map/location-picker";
import { CITY, partnerHubs } from "@/lib/data/coverage";

export function Coverage() {
  const [place, setPlace] = useState<PickedPlace | null>(null);
  return (
    <section id="coverage" className="border-t-2 border-border bg-muted py-20 sm:py-24">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div>
          <SectionHeading
            align="left"
            eyebrow="Delivery coverage"
            title={`Now delivering across ${CITY.name}`}
            description="Enter your college, hostel, home or address to check if we deliver to you."
          />
          <ul className="mt-8 grid gap-3">
            {partnerHubs.map((h) => (
              <li key={h.id} data-reveal="left" className="flex items-center gap-3 text-sm">
                <span className="grid size-8 place-items-center rounded-lg border-2 border-border bg-bw">
                  <MapPin className="size-4 text-ink" aria-hidden />
                </span>
                <span>
                  <span className="font-medium">{h.area}</span>
                  <span className="text-muted-foreground"> · {h.radiusKm} km radius</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs text-muted-foreground">Service zones shown are sample data for the launch city.</p>
        </div>
        <div data-reveal="right" className="rounded-base border-2 border-border bg-bw shadow-shadow p-4 sm:p-5">
          <LocationPicker value={place} onChange={setPlace} mapClassName="h-80 sm:h-96" />
        </div>
      </Container>
    </section>
  );
}
