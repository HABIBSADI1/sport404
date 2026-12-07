import Script from "next/script";
import { GoogleAnalytics } from "@next/third-parties/google";

/** Loads GA4, Plausible and AdSense only when their env vars are set, so dev and preview stay clean. */
export function Analytics() {
  const ga = process.env.NEXT_PUBLIC_GA_ID;
  const plausible = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  const adsense = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  return (
    <>
      {ga && <GoogleAnalytics gaId={ga} />}
      {plausible && (
        <Script defer data-domain={plausible} src="https://plausible.io/js/script.js" strategy="afterInteractive" />
      )}
      {adsense && (
        <Script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsense}`}
          crossOrigin="anonymous"
          strategy="lazyOnload"
        />
      )}
    </>
  );
}
