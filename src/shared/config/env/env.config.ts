// All environment access goes through this file.
// NEXT_PUBLIC_* values are inlined at build time (static export).

const resolveSiteUrl = (): string => {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL;
  }
  // Provided by Vercel at build time (domain without protocol).
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return 'http://localhost:3000';
};

export const env = {
  contactTelegram: process.env.NEXT_PUBLIC_CONTACT_TELEGRAM || 'example_admin',
  /** Absolute site URL, used for link previews (Open Graph). */
  siteUrl: resolveSiteUrl(),
} as const;
