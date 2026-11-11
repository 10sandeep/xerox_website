import { Coverage } from "@/components/home/coverage";
import { Hero } from "@/components/home/hero";
import { Pricing } from "@/components/home/pricing";
import { QuickOrder } from "@/components/home/quick-order";
import { CtaBand, Faq, HowItWorks, Services, Testimonials, WhyUs } from "@/components/home/sections";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Online Document Printing & Delivery | Print PDF, Photos & Assignments",
  absoluteTitle: true,
  description:
    "Print PDFs, assignments, reports, photos and documents online. Choose colour or black & white, upload your files and get them delivered to your door.",
  path: "/",
});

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
