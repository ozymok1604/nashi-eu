import Image from 'next/image';
import Link from 'next/link';

import { ANALYTICS_EVENT } from '@shared/config';
import { analyticsAttributes } from '@shared/lib';
import type { IconName } from '@shared/ui';
import { ButtonLink, Icon, Tag } from '@shared/ui';

import { getProviderPath } from '../../lib/provider.util';
import { getProviderContactLinks } from '../../lib/providerContacts.util';
import type { Provider } from '../../model/provider.types';
import { ProviderRating } from '../ProviderRating/ProviderRating';
import styles from './ProviderCard.module.scss';

type ProviderCardProps = {
  provider: Provider;
  categoryLabel: string;
  categoryIcon: IconName;
  locationLabels: string[];
};

/** Catalog card. The whole card opens the provider page; contact buttons stay directly clickable. */
export const ProviderCard = ({ provider, categoryLabel, categoryIcon, locationLabels }: ProviderCardProps) => {
  const contactLinks = getProviderContactLinks(provider);
  const titleId = `provider-${provider.id}`;
  const cover = provider.photos?.[0];
  const photosCount = provider.photos?.length ?? 0;

  return (
    <article className={styles.card} aria-labelledby={titleId}>
      {cover && (
        <div className={styles.cover}>
          <Image
            src={cover.src}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className={styles.coverImage}
          />
          <span className={styles.photoBadge}>
            <Icon name="image" size="sm" />
            {photosCount} фото
          </span>
        </div>
      )}

      <div className={styles.body}>
        <div className={styles.header}>
          <span className={styles.badge}>
            <Icon name={categoryIcon} />
          </span>
          <div className={styles.heading}>
            <p className={styles.category}>{categoryLabel}</p>
            <h3 id={titleId} className={styles.name}>
              <Link href={getProviderPath(provider.id)} className={styles.nameLink} data-provider-link="">
                {provider.name}
              </Link>
            </h3>
            <ProviderRating rating={provider.rating} reviewsCount={provider.reviewsCount} />
          </div>
        </div>

        <p className={styles.description}>{provider.description}</p>

        {provider.services && provider.services.length > 0 && (
          <ul className={styles.tags} aria-label="Послуги">
            {provider.services.map((service) => (
              <li key={service}>
                <Tag>{service}</Tag>
              </li>
            ))}
          </ul>
        )}

        <dl className={styles.details}>
          <div className={styles.detail}>
            <dt>
              <Icon name="mapPin" size="sm" title="Міста" />
            </dt>
            <dd>{locationLabels.join(', ')}</dd>
          </div>
          {provider.languages && provider.languages.length > 0 && (
            <div className={styles.detail}>
              <dt>
                <Icon name="globe" size="sm" title="Мови" />
              </dt>
              <dd>{provider.languages.join(', ')}</dd>
            </div>
          )}
          {provider.priceFrom && (
            <div className={styles.detail}>
              <dt>
                <Icon name="tag" size="sm" title="Ціна" />
              </dt>
              <dd className={styles.price}>{provider.priceFrom}</dd>
            </div>
          )}
        </dl>

        <div className={styles.footer}>
          {contactLinks.length > 0 && (
            <div className={styles.contacts}>
              {contactLinks.map((link) => (
                <ButtonLink
                  key={link.key}
                  href={link.href}
                  external={link.external}
                  variant="secondary"
                  iconName={link.icon}
                  aria-label={`${link.label} — ${provider.name}`}
                  {...analyticsAttributes(ANALYTICS_EVENT.contactClick, {
                    provider: provider.id,
                    type: link.key,
                    place: 'card',
                  })}
                >
                  {link.label}
                </ButtonLink>
              ))}
            </div>
          )}
          <span className={styles.more} aria-hidden="true">
            Детальніше
            <Icon name="chevronRight" size="sm" />
          </span>
        </div>
      </div>
    </article>
  );
};
