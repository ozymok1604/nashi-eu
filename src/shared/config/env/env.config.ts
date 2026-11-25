// All public environment access goes through this file.
// NEXT_PUBLIC_* values are inlined into the browser bundle.
// The Supabase service-role key is read only in server modules and is not listed here.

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
  /** Absolute site URL, used for link previews (Open Graph), canonical URLs and the sitemap. */
  siteUrl: resolveSiteUrl(),
  /**
   * Google Search Console "HTML tag" verification code (the `content` value only; public by design).
   * Set the env var to an empty value to remove the tag.
   */
  googleSiteVerification:
    (process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? 'tytcoOLJh6NB0RZLI7F4edsFvrptPVBst-Xzg0OO6Fk') || undefined,
  /**
   * Umami Cloud website ID (public — it is visible in the page source anyway). Set the env var to an
   * empty value to disable analytics.
   */
  umamiWebsiteId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID ?? 'e1d900bb-4205-4c79-8df8-d9d74965cb49',
} as const;
