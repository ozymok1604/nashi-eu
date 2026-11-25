import Link from 'next/link';
import { Fragment } from 'react';

import { getCategory } from '@entities/category';
import { getCategoryPath, getCityPath, hasLandingPage } from '@entities/landing';
import { getLandingCatalog } from '@entities/landing/server';
import { getLocationLabel } from '@entities/location';
import { getAboutParagraphs, getProviderContactLinks, ProviderRating } from '@entities/provider';
import type { Provider } from '@entities/provider';
import { ShareButton } from '@features/shareLink';
import { ANALYTICS_EVENT, siteConfig } from '@shared/config';
import { analyticsAttributes, cn } from '@shared/lib';
import { ButtonLink, Container, Gallery, Icon, Tag } from '@shared/ui';

import styles from './ProviderDetails.module.scss';

/** Max buttons in the phone bottom bar; the full list is in the contact panel. */
const BOTTOM_BAR_CONTACTS = 3;

type ProviderDetailsProps = {
  provider: Provider;
};

export const ProviderDetails = async ({ provider }: ProviderDetailsProps) => {
  const category = getCategory(provider.categoryId);
  const contacts = getProviderContactLinks(provider);
  const aboutParagraphs = getAboutParagraphs(provider.about);
  const photos = provider.photos ?? [];
  const services = provider.services ?? [];
  const hasCategoryPage = hasLandingPage(await getLandingCatalog(), { kind: 'category', categoryId: category.id });

  return (
    <article aria-labelledby="provider-title" className={styles.page}>
      <Container className={styles.layout}>
        <div className={styles.main}>
          <section className={cn(styles.panel, styles.intro)}>
            <div className={styles.introHeader}>
              <span className={styles.badge}>
                <Icon name={category.icon} />
              </span>
              <p className={styles.category}>
                {hasCategoryPage ? <Link href={getCategoryPath(category.id)}>{category.label}</Link> : category.label}
              </p>
            </div>
            <h1 id="provider-title" className={styles.title}>
              {provider.name}
            </h1>
            <ProviderRating rating={provider.rating} size="lg" />
            <p className={styles.lead}>{provider.description}</p>

            <dl className={styles.facts}>
              <div className={styles.fact}>
                <dt>
                  <Icon name="mapPin" size="sm" />
                  Де працює
                </dt>
                <dd>
                  {provider.locations.map((townId, index) => (
                    <Fragment key={townId}>
                      {index > 0 && ', '}
                      {/* Every town of a listed provider has its own page. */}
                      <Link href={getCityPath(townId)}>{getLocationLabel(townId)}</Link>
                    </Fragment>
                  ))}
                </dd>
              </div>
              {provider.priceFrom && (
                <div className={styles.fact}>
                  <dt>
                    <Icon name="tag" size="sm" />
                    Ціна
                  </dt>
                  <dd className={styles.strong}>{provider.priceFrom}</dd>
                </div>
              )}
              {provider.languages && provider.languages.length > 0 && (
                <div className={styles.fact}>
                  <dt>
                    <Icon name="globe" size="sm" />
                    Мови
                  </dt>
                  <dd>{provider.languages.join(', ')}</dd>
                </div>
              )}
            </dl>
          </section>

          {photos.length > 0 && (
            <section aria-labelledby="photos-title" className={styles.panel}>
              <h2 id="photos-title" className={styles.sectionTitle}>
                Фото <span className={styles.count}>{photos.length}</span>
              </h2>
              <Gallery photos={photos} />
            </section>
          )}

          {(aboutParagraphs.length > 0 || services.length > 0) && (
            <section aria-labelledby="about-title" className={styles.panel}>
              <h2 id="about-title" className={styles.sectionTitle}>
                Про послугу
              </h2>
              {aboutParagraphs.map((paragraph) => (
                <p key={paragraph} className={styles.paragraph}>
                  {paragraph}
                </p>
              ))}
              {services.length > 0 && (
                <>
                  <h3 className={styles.subTitle}>Послуги</h3>
                  <ul className={styles.tags}>
                    {services.map((service) => (
                      <li key={service}>
                        <Tag>{service}</Tag>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          )}
        </div>

        <aside className={styles.aside} aria-labelledby="contact-title">
          <div className={cn(styles.panel, styles.contactPanel)}>
            <h2 id="contact-title" className={styles.sectionTitle}>
              Зв’язатися
            </h2>
            {contacts.length > 0 ? (
              <div className={styles.contactList}>
                {contacts.map((link, index) => (
                  <ButtonLink
                    key={link.key}
                    href={link.href}
                    external={link.external}
                    variant={index === 0 ? 'primary' : 'secondary'}
                    iconName={link.icon}
                    className={styles.contactButton}
                    {...analyticsAttributes(ANALYTICS_EVENT.contactClick, {
                      provider: provider.id,
                      type: link.key,
                      place: 'page',
                    })}
                  >
                    {link.label}
                  </ButtonLink>
                ))}
              </div>
            ) : (
              <p className={styles.hint}>Контакти поки не додані.</p>
            )}
            <p className={styles.hint}>Напишіть, що знайшли контакт на «{siteConfig.name}» — так нам легше розвивати каталог.</p>
            <ShareButton
              title={provider.name}
              className={styles.share}
              analytics={analyticsAttributes(ANALYTICS_EVENT.shareClick, { provider: provider.id })}
            />
          </div>
        </aside>
      </Container>

      {contacts.length > 0 && (
        <div className={styles.bottomBar}>
          <Container className={styles.bottomBarInner}>
            {contacts.slice(0, BOTTOM_BAR_CONTACTS).map((link, index) => (
              <ButtonLink
                key={link.key}
                href={link.href}
                external={link.external}
                variant={index === 0 ? 'primary' : 'secondary'}
                iconName={link.icon}
                className={styles.bottomBarButton}
                {...analyticsAttributes(ANALYTICS_EVENT.contactClick, {
                  provider: provider.id,
                  type: link.key,
                  place: 'bottom-bar',
                })}
              >
                {link.label}
              </ButtonLink>
            ))}
          </Container>
        </div>
      )}
    </article>
  );
};
