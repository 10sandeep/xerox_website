import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/seo/metadata";
import { Suspense } from "react";
import { Container } from "@/components/ui/misc";
import { TrackOrder } from "@/components/track/track-order";

export const metadata: Metadata = privatePageMetadata("Track your order", "Track your Printora print order with your order ID.", "/track");

export default function TrackPage() {
  return (
    <div className="bg-muted">
      <Container className="py-14 sm:py-20">
        <Suspense fallback={<div className="h-96" />}>
          <TrackOrder />
        </Suspense>
      </Container>
    </div>
  );
}
