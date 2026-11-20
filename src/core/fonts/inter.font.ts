import { Inter } from 'next/font/google';

// Self-hosted at build time by next/font; exposed as the --font-inter CSS variable.
export const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
  variable: '--font-inter',
});
