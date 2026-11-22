import Script from 'next/script';

import { env } from '@shared/config';

const UMAMI_SCRIPT_SRC = 'https://cloud.umami.is/script.js';

/**
 * Umami Cloud analytics: cookieless, anonymous page views and click events.
 * Loaded only for the production domain, so local runs and builds without a real
 * site URL are never counted. `data-domains` also stops counting on preview deployments.
 */
export const UmamiScript = () => {
  const { hostname } = new URL(env.siteUrl);
  if (!env.umamiWebsiteId || hostname === 'localhost') {
    return null;
  }

  return (
    <Script
      src={UMAMI_SCRIPT_SRC}
      data-website-id={env.umamiWebsiteId}
      data-domains={hostname}
      strategy="afterInteractive"
    />
  );
};
