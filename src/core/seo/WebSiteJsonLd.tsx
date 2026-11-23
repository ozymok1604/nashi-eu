import { env, siteConfig } from '@shared/config';
import { JsonLd } from '@shared/ui';

// schema.org WebSite markup: Google reads the site name shown in search results from the home page.
const webSiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: siteConfig.name,
  url: new URL('/', env.siteUrl).toString(),
  inLanguage: 'uk',
  description: siteConfig.description,
};

export function WebSiteJsonLd() {
  return <JsonLd data={webSiteSchema} />;
}
