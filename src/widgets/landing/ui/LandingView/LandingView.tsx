import Link from 'next/link';

import { getCategory } from '@entities/category';
import { getLocationLabel } from '@entities/location';
import {
  getLandingBreadcrumbs,
  getLandingContent,
  getPageProviders,
  getRelatedLandingLinks,
} from '@entities/landing';
import type { LandingPage } from '@entities/landing';
import { getLandingCatalog } from '@entities/landing/server';
import { DEFAULT_PROVIDER_SORT, ProviderCard, sortProviders } from '@entities/provider';
import { siteConfig } from '@shared/config';
import { Container, JsonLd } from '@shared/ui';

import { buildLandingSchema } from '../../model/landingSeo.util';
import styles from './LandingView.module.scss';

type LandingViewProps = {
  page: LandingPage;
};

/** Search landing page: providers of a town and/or category plus links to related pages. */
export const LandingView = async ({ page }: LandingViewProps) => {
  const catalog = await getLandingCatalog();
  const content = getLandingContent(catalog, page);
  const list = sortProviders(getPageProviders(catalog, page), DEFAULT_PROVIDER_SORT);
  const crumbs = [{ href: '/', label: siteConfig.name }, ...getLandingBreadcrumbs(page)];
  const relatedGroups = getRelatedLandingLinks(catalog, page);

  return (
    <>
      <JsonLd data={buildLandingSchema(catalog, page)} />

      <section aria-labelledby="landing-title" className={styles.hero}>
        <Container className={styles.heroInner}>
          <nav aria-label="Навігація">
            <ol className={styles.breadcrumbs}>
              {crumbs.map((crumb, index) => (
                <li key={crumb.href}>
                  {index < crumbs.length - 1 ? (
                    <Link href={crumb.href}>{crumb.label}</Link>
                  ) : (
                    <span aria-current="page">{crumb.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1 id="landing-title" className={styles.title}>
            {content.heading}
          </h1>
          <p className={styles.intro}>{content.intro}</p>
        </Container>
      </section>

      <Container className={styles.body}>
        <ul className={styles.grid}>
          {list.map((provider) => {
            const category = getCategory(provider.categoryId);
            return (
              <li key={provider.id}>
                <ProviderCard
                  provider={provider}
                  categoryLabel={category.label}
                  categoryIcon={category.icon}
                  locationLabels={provider.locations.map(getLocationLabel)}
                />
              </li>
            );
          })}
        </ul>

        {relatedGroups.map((group) => (
          <nav key={group.title} aria-label={group.title} className={styles.related}>
            <h2 className={styles.relatedTitle}>{group.title}</h2>
            <ul className={styles.relatedLinks}>
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={styles.relatedLink}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <p className={styles.more}>
          <Link href="/">Увесь каталог з пошуком і фільтрами</Link>
        </p>
      </Container>
    </>
  );
};
