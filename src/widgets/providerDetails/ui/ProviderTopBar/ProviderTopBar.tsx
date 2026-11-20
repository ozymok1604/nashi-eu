import Link from 'next/link';

import { siteConfig } from '@shared/config';
import { Container } from '@shared/ui';

import { BackLink } from '../BackLink/BackLink';
import styles from './ProviderTopBar.module.scss';

export const ProviderTopBar = () => (
  <header className={styles.bar}>
    <Container className={styles.inner}>
      <BackLink />
      <Link href="/" className={styles.brand}>
        <span className={styles.flag} aria-hidden="true" />
        {siteConfig.name}
      </Link>
    </Container>
  </header>
);
