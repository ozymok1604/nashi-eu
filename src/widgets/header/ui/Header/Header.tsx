import { categories } from '@entities/category';
import { locations } from '@entities/location';
import { providers } from '@entities/provider';
import { siteConfig } from '@shared/config';
import { pluralizeUk } from '@shared/lib';
import type { IconName } from '@shared/ui';
import { Container, Icon } from '@shared/ui';

import styles from './Header.module.scss';

type Stat = {
  icon: IconName;
  text: string;
};

const stats: Stat[] = [
  {
    icon: 'users',
    text: `${providers.length} ${pluralizeUk(providers.length, ['майстер', 'майстри', 'майстрів'])}`,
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

export const Header = () => (
  <header className={styles.header}>
    <a href="#catalog" className={styles.skipLink}>
      Перейти до каталогу
    </a>
    <Container className={styles.inner}>
      <p className={styles.region}>
        <span className={styles.flag} aria-hidden="true" />
        Спліт і околиці · Хорватія
      </p>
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
