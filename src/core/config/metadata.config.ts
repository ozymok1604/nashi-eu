import type { Metadata, Viewport } from 'next';

import { env, siteConfig } from '@shared/config';

export const siteMetadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: `${siteConfig.name} — ${siteConfig.subtitle}`,
  description: siteConfig.description,
  // Filtered views (/?q=…) point search engines to the main catalog URL.
  alternates: { canonical: '/' },
  verification: env.googleSiteVerification ? { google: env.googleSiteVerification } : undefined,
  openGraph: {
    title: siteConfig.name,
    siteName: siteConfig.name,
    description: siteConfig.subtitle,
    locale: 'uk_UA',
    type: 'website',
    images: [siteConfig.ogImage],
  },
  // Large image card on X and other sites that read Twitter tags.
  twitter: {
    card: 'summary_large_image',
    images: [siteConfig.ogImage.url],
  },
};

export const siteViewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#edf3fc' },
    { media: '(prefers-color-scheme: dark)', color: '#18233a' },
  ],
};
