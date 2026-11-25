import { categories } from '@entities/category';
import { getLocationLabel, locations, regions } from '@entities/location';
import { getPublishedProviders } from '@entities/provider/server';
import { ANALYTICS_EVENT, siteConfig } from '@shared/config';
import { analyticsAttributes, pluralizeUk } from '@shared/lib';
import type { IconName } from '@shared/ui';
import { ButtonLink, Container, Icon } from '@shared/ui';

import styles from './Header.module.scss';

type Stat = {
  icon: IconName;
  text: string;
};

// Main cities of all regions, e.g. "Спліт · Загреб · Хорватія".
const regionBadge = [...regions.map((region) => getLocationLabel(region.mainTown)), 'Хорватія'].join(' · ');

export const Header = async () => {
  const providerCount = (await getPublishedProviders()).length;
  const stats: Stat[] = [
    {
      icon: 'users',
      text: `${providerCount} ${pluralizeUk(providerCount, ['послуга', 'послуги', 'послуг'])}`,
    },
    {
      icon: 'mapPin',
      text: `${locations.length} ${pluralizeUk(locations.length, ['місто', 'міста', 'міст'])}`,
    },
    {
      icon: 'other',
      text: `${categories.length} ${pluralizeUk(categories.length, ['категорія', 'категорії', 'категорій'])}`,
    },
  ];

  return (
  <header className={styles.header}>
    <a href={`#${siteConfig.sectionIds.catalog}`} className={styles.skipLink}>
      Перейти до каталогу
    </a>
    <Container className={styles.inner}>
      <div className={styles.topRow}>
        <p className={styles.region}>
          <span className={styles.flag} aria-hidden="true" />
          <span className={styles.regionText}>{regionBadge}</span>
        </p>
        <ButtonLink
          href="/dodaty/"
          iconName="plus"
          className={styles.addButton}
          aria-label="Додати послугу"
          {...analyticsAttributes(ANALYTICS_EVENT.addServiceClick)}
        >
          Додати<span className={styles.addButtonExtra}> послугу</span>
        </ButtonLink>
      </div>
      <h1 className={styles.title}>{siteConfig.name}</h1>
      <p className={styles.subtitle}>{siteConfig.subtitle}</p>
      <ul className={styles.stats} aria-label="Коротко про каталог">
        {stats.map((stat) => (
          <li key={stat.icon} className={styles.stat}>
            <Icon name={stat.icon} size="sm" />
            {stat.text}
          </li>
        ))}
      </ul>
    </Container>
  </header>
  );
};
