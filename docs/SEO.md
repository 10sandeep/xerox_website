# SEO setup and launch guide

Everything in the codebase is SEO-ready. Indexing **stays off until you set `NEXT_PUBLIC_SITE_URL`**, so a local or preview build can never end up in Google with `localhost` links.

## 1. Values you must enter

Set these in your hosting provider's environment variables (e.g. Vercel → Project → Settings → Environment Variables) or `.env.local`, then redeploy. `NEXT_PUBLIC_*` values are baked in at build time.

| Variable | Where to get it | Effect |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Your live domain, e.g. `https://www.yourdomain.in` (https, no trailing slash) | Turns on indexing; used for canonicals, sitemap, Open Graph, JSON-LD |
| `NEXT_PUBLIC_DISABLE_INDEXING` | Set `true` on staging/preview only | Forces noindex even with a site URL |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Search Console → Add property → URL prefix → **HTML tag**. Copy only the `content="…"` value | Adds `<meta name="google-site-verification">` |
| `NEXT_PUBLIC_GA4_ID` | GA4 → Admin → Data streams → Web → Measurement ID (`G-…`) | Loads GA4 |
| `NEXT_PUBLIC_GTM_ID` | Tag Manager → container ID (`GTM-…`) | Loads GTM instead of GA4 (configure GA4 inside GTM) |

Prefer **Domain property** verification (DNS TXT record at your registrar) in Search Console if you can; it covers http/https and www/non-www. The HTML tag above is the fallback.

### Business facts to replace in code (never invented)

- `src/lib/config/site.ts`: contact email/phone, registered address, social profile URLs. Placeholders are automatically kept out of structured data; once real, the email and social URLs appear in the Organization schema.
- `src/lib/seo/config.ts` → `serviceArea.confirmed`: set to `true` only when delivery in the coverage zones is live. This makes `/printing-in-bhubaneswar` indexable, adds it to the sitemap, and adds `areaServed` to Service schema.
- `src/lib/data/coverage.ts`: replace the sample hubs with real ones.
- `src/lib/pricing.ts`: the rate card is marked SAMPLE; landing pages read prices from it.
- `src/lib/data/content.ts`: homepage testimonials are placeholders. Replace with real, consented quotes or remove them. **Do not** add review/rating schema for them.

## 2. What's implemented

### Pages and keyword map

One page per search intent; no near-duplicate pages.

| URL | Primary intent / keywords |
|---|---|
| `/` | online document printing service, online printing and delivery, print documents online |
| `/online-document-printing` | document printing online, document printing with home delivery, online photocopy service |
| `/pdf-printing` | online PDF printing, print PDF online |
| `/colour-printing` | online colour printing |
| `/black-and-white-printing` | black and white document printing, affordable printing service |
| `/assignment-printing` | print assignments online |
| `/project-report-printing` | print project reports, thesis printing |
| `/photo-printing` | print photos online |
| `/bulk-printing` | bulk document printing |
| `/student-printing` | print college notes, student printing |
| `/printing-in-bhubaneswar` | online printing service in Bhubaneswar, PDF/assignment printing in Bhubaneswar, printing near me *(noindex until `serviceArea.confirmed`)* |
| `/blog` + 10 guides | informational queries ("how to print…"), linking to the service pages |

"Near me" searches are won mainly through a **Google Business Profile** and local relevance, not by putting "near me" on a page, so it isn't repeated in copy.

Landing page content: `src/lib/seo/landing-pages.ts`. Blog posts: `src/lib/seo/blog.ts`. Add a post by appending to `posts`; it's added to the sitemap and blog index automatically.

### Technical

- `/sitemap.xml` (`src/app/sitemap.ts`): public pages only.
- `/robots.txt` (`src/app/robots.ts`): allows all; blocks `/api/`, `/uploads/`, `/files/`, `/account/`, `/dashboard/`, `/admin/`; links the sitemap. Blocks everything while `NEXT_PUBLIC_SITE_URL` is unset.
- **noindex** on `/order`, `/track`, `/login`, `/signup` via meta tag **and** `X-Robots-Tag` header (`next.config.ts`). They're not blocked in robots.txt on purpose: Google must fetch a page to see its noindex.
- Canonical URL, Open Graph, X card on every page (`src/lib/seo/metadata.ts`).
- 301 redirects for common variants (`/color-printing` → `/colour-printing`, etc.) in `next.config.ts`.
- Real 404 status for unknown URLs.
- Favicon (`src/app/icon.svg`), Apple touch icon (`src/app/apple-icon.tsx`), share image (`src/app/opengraph-image.tsx`), web manifest (`src/app/manifest.ts`).
- Security headers: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`; `X-Powered-By` removed.
- HTTPS: enforce at the host (Vercel does this automatically). Pick www **or** non-www and redirect the other at the host/DNS level, then use that exact origin in `NEXT_PUBLIC_SITE_URL`.

### Structured data (JSON-LD, `src/lib/seo/schema.ts`)

| Type | Where |
|---|---|
| Organization | every public page |
| WebSite | every public page |
| Service | each landing page |
| BreadcrumbList | landing pages, blog index, blog posts |
| Article | blog posts |

**Not emitted on purpose:** LocalBusiness (needs a real, verifiable address: add once `site.ts` has one), AggregateRating/Review (no real reviews), Offer/price (rate card is sample data), FAQPage (Google only shows FAQ rich results for government and health sites now; the FAQ text is still on the pages).

Validate after deploying: [Rich Results Test](https://search.google.com/test/rich-results) and [Schema Markup Validator](https://validator.schema.org/).

### Conversion tracking

`src/lib/analytics.ts` sends a GA4 **`purchase`** event with order ID, value and INR when an order is actually placed (`order-flow.tsx`). Demo orders (no backend configured) are **not** sent, so test orders never count. No personal data (name, phone, address, file names) is sent. In GA4, mark `purchase` as a **key event**.

When online payments go live, consider sending `purchase` only after payment is verified server-side, and sending `begin_checkout` when the payment step opens.

## 3. Privacy and uploaded files

- Uploaded files must live in a **private** Supabase Storage bucket with RLS and be served only through short-lived **signed URLs**, never public URLs (see `src/lib/services/storage.ts`). Storage URLs are on the Supabase domain, so robots.txt on this site can't protect them: access control can.
- Never link to an uploaded file from a public page, and never put order IDs, names or addresses in page titles, descriptions or URLs of indexable pages.
- If you add account pages (`/account`, `/dashboard`), they're already disallowed in robots.txt. Also give them `privatePageMetadata()`.

## 4. Prioritised launch checklist

**Before launch (blocking)**
1. Set `NEXT_PUBLIC_SITE_URL` in production; set `NEXT_PUBLIC_DISABLE_INDEXING=true` on staging.
2. Replace placeholder contact details, legal entity details and social links in `site.ts`.
3. Replace or remove placeholder testimonials.
4. Confirm the real coverage zones and rate card; then set `serviceArea.confirmed = true` if Bhubaneswar delivery is live.
5. Deploy, then check `https://yourdomain/robots.txt` and `/sitemap.xml` load and use your domain.
6. Make sure the Storage bucket is private with signed URLs.

**Launch week**
7. Verify the domain in Google Search Console (Domain property via DNS).
8. Submit `https://yourdomain/sitemap.xml` under Sitemaps.
9. URL Inspection → "Request indexing" for `/` and the main service pages.
10. Add GA4 (or GTM), mark `purchase` as a key event, link GA4 to Search Console.
11. Run the Rich Results Test on `/`, `/pdf-printing` and one blog post.
12. Run PageSpeed Insights on mobile for `/` and `/pdf-printing`; fix anything red.
13. Create a Google Business Profile once you have a genuine, verifiable business location or service area, using the same name, phone and address as the site.

**Ongoing**
14. Search Console → Pages: watch "Not indexed" reasons weekly for the first month.
15. Search Console → Performance: track impressions, clicks, CTR and average position per page and query. Rewrite titles/descriptions of pages with high impressions but low CTR.
16. Track positions for the primary keywords monthly (Search Console's average position is enough to start).
17. Publish a new genuinely useful guide every few weeks, linked to the relevant service page.
18. Earn local links: college clubs, student portals, local directories.
19. Watch Core Web Vitals in Search Console (needs real traffic; appears after a few weeks).

## 5. Core Web Vitals notes

- All landing pages, the blog and legal pages are statically pre-rendered (no client data fetching).
- Fonts use `next/font` (self-hosted, `display: swap`), so there's no layout shift from font loading.
- The map (Leaflet) is loaded only on the client, on demand; analytics load `afterInteractive`.
- `next/image` is configured for AVIF/WebP. The site currently has no raster content images; use `next/image` with explicit `width`/`height` for any you add.
- Scroll-reveal animations use `opacity`/`translate` only, so they don't cause CLS.
- Field data (real LCP/INP/CLS) can only be measured after launch; check PageSpeed Insights and Search Console.
