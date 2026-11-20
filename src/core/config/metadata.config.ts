import type { Metadata, Viewport } from 'next';

import { env, siteConfig } from '@shared/config';

export const siteMetadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: `${siteConfig.name} — ${siteConfig.subtitle}`,
  description: siteConfig.description,
  openGraph: {
    title: siteConfig.name,
    description: siteConfig.subtitle,
    locale: 'uk_UA',
    type: 'website',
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
