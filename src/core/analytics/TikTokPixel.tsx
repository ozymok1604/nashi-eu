import Script from 'next/script';

import { env } from '@shared/config';

import { TikTokPageViews } from './TikTokPageViews';

// Public by design: the ID is visible in the page source anyway.
const TIKTOK_PIXEL_ID = 'DC5DCTRC77UFB3T6BHQ0';

// TikTok's standard loader. The hostname is JSON-encoded, so the env value cannot break out of the script.
const buildLoader = (pixelId: string, hostname: string) => `
if (location.hostname === ${JSON.stringify(hostname)}) {
!function (w, d, t) {
  w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(
var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script")
;n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
  ttq.load(${JSON.stringify(pixelId)});
  ttq.page();
}(window, document, 'ttq');
}`;

/**
 * TikTok Pixel (ads attribution). Unlike Umami it sets cookies and sends device data to TikTok.
 * Server component: the hostname comes from env.siteUrl, whose Vercel fallback is server-only.
 * Loaded only on the production domain.
 */
export const TikTokPixel = () => {
  const { hostname } = new URL(env.siteUrl);
  if (hostname === 'localhost') {
    return null;
  }

  return (
    <>
      <Script id="tiktok-pixel" strategy="afterInteractive">
        {buildLoader(TIKTOK_PIXEL_ID, hostname)}
      </Script>
      <TikTokPageViews />
    </>
  );
};
