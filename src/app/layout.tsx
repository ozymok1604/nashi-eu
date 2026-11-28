import type { ReactNode } from 'react';

import { inter, siteMetadata, siteViewport, TikTokPixel, UmamiScript } from '@core';

export const metadata = siteMetadata;
export const viewport = siteViewport;

type RootLayoutProps = {
  children: ReactNode;
};

// Next.js requires the root layout here; all shell concerns (styles, fonts, metadata) live in `core`.
export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="uk" className={inter.variable}>
      <body>
        {children}
        <UmamiScript />
        <TikTokPixel />
      </body>
    </html>
  );
}
