# Printora: on-demand printing & delivery

"Your Documents. Printed & Delivered." A Next.js frontend where students upload documents and photos, set print options, pin a delivery location, and place an order.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

> Scripts use **Turbopack**. With Node 26 on Windows, the webpack production build emits server chunk paths that `next start` can't resolve. Turbopack doesn't have that problem.

Copy `.env.example` to `.env.local` to turn on integrations. Every key is optional. Without one, the app runs in **demo mode** and says so on screen.

## Stack

Next.js 15 (App Router), TypeScript, Tailwind CSS v4, shadcn-style components (`components/ui`, Radix + CVA), Lucide icons, React Hook Form + Zod, pdf.js (page count and preview), Leaflet/OpenStreetMap (map).

## Structure

```
src/
  app/
    (site)/            navbar + footer layout
      page.tsx         homepage
      order/           6-step order flow (?step=upload|configure|delivery|review|payment)
      track/           order tracking (?id=PR-XXXXXXXX, or "SAMPLE")
      terms/ privacy/ refund-policy/
    (auth)/login, (auth)/signup
  components/
    ui/        primitives (button, input, card, choice-group, accordion, …)
    layout/    navbar, footer, logo, legal page
    home/      hero, quick order, pricing calculator, coverage map, sections
    upload/    dropzone, file card (preview / progress / replace / remove)
    print/     print options form, price summary
    map/       leaflet map, location picker (search, geolocation, serviceability)
    order/     stepper, steps, orchestrator, summary
    track/     timeline, tracking UI
    auth/      email/password + Google login, sign-up form, login prompt
  lib/
    pricing.ts       SAMPLE rate card + estimators (single source of truth)
    page-range.ts    "1-5, 8, 10-12" parser
    files.ts         validation, read progress, PDF inspection
    store/           order context (files, location, address, payment)
    validation/      Zod schemas
    data/            sample coverage zones, services, FAQ, placeholder testimonials
    services/        BACKEND INTEGRATION POINTS (see below)
  types/order.ts
```

## Integration points (`src/lib/services`)

| File | Today (no keys) | To connect |
|---|---|---|
| `auth.ts` | Returns a "not configured" result, shown in the UI | Supabase Auth: email/password + Google |
| `storage.ts` | Files stay in the browser | Supabase Storage private bucket + RLS, deleted after delivery |
| `orders.ts` | Orders saved to this browser's localStorage, labelled demo, status never advances | Supabase `orders` tables + Realtime for status |
| `payments.ts` | Online methods disabled; Pay on delivery only | Razorpay / Cashfree via server routes + signature verification |
| `geocoding.ts` | Sample places + OSM Nominatim | Google Places / Geocoding; swap `map/leaflet-map.tsx` |
| `notifications.ts` | Not configured | Firebase Cloud Messaging |

`integrations.ts` reads env vars and holds the flags. No service fakes a successful payment or a live tracking update.

## SEO

Landing pages, blog, sitemap, robots, structured data and Google tools are set up. Indexing is **off until `NEXT_PUBLIC_SITE_URL` is set**. See [docs/SEO.md](docs/SEO.md) for setup, the keyword map and the launch checklist.

## Placeholder content to replace before launch

- Contact details and social links in `lib/config/site.ts`
- Testimonials in `lib/data/content.ts` (marked on the page)
- Rate card in `lib/pricing.ts` and zones in `lib/data/coverage.ts` (Odisha sample data)
- Legal page text (marked as templates)
