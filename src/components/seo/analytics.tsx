import Script from "next/script";
import { googleTools } from "@/lib/seo/config";

/**
 * Google Tag Manager or GA4, loaded after the page is interactive so it
 * doesn't affect LCP. Renders nothing until an ID is set in the environment.
 * If both are set, GTM wins: configure the GA4 tag inside the GTM container.
 *
 * Page views: GA4's enhanced measurement ("Page changes based on browser
 * history events", on by default) records client-side navigations.
 */
export function Analytics() {
  const { gtmId, ga4Id } = googleTools;

  if (gtmId) {
    return (
      <>
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(gtmId)});`}
        </Script>
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(gtmId)}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>
      </>
    );
  }

  if (ga4Id) {
    return (
      <>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`} strategy="afterInteractive" />
        <Script id="ga4" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config',${JSON.stringify(ga4Id)});`}
        </Script>
      </>
    );
  }

  return null;
}
