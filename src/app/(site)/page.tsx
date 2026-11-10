import { Coverage } from "@/components/home/coverage";
import { Hero } from "@/components/home/hero";
import { Pricing } from "@/components/home/pricing";
import { QuickOrder } from "@/components/home/quick-order";
import { CtaBand, Faq, HowItWorks, Services, Testimonials, WhyUs } from "@/components/home/sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <QuickOrder />
      <HowItWorks />
      <Services />
      <WhyUs />
      <Pricing />
      <Coverage />
      <Testimonials />
      <Faq />
      <CtaBand />
    </>
  );
}
