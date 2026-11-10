import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui/misc";
import { OrderFlow } from "@/components/order/order-flow";

export const metadata: Metadata = { title: "Order prints" };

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
