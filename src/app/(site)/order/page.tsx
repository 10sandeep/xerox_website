import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/seo/metadata";
import { Suspense } from "react";
import { Container } from "@/components/ui/misc";
import { OrderFlow } from "@/components/order/order-flow";

export const metadata: Metadata = privatePageMetadata("Order prints", "Upload documents and photos, choose print settings and delivery, and place your order.", "/order");

export default function OrderPage() {
  return (
    <div className="bg-bw">
      <Container className="py-8 sm:py-12">
        <Suspense fallback={<div className="h-96" />}>
          <OrderFlow />
        </Suspense>
      </Container>
    </div>
  );
}
